import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserByEmail, saveMockOtp } from "@/lib/mockDb";
import { sendOtpEmail } from "@/lib/mail";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    await dbConnect();
    const { name, email, password } = await request.json();
    const targetRole = "student";

    if (!name || !email || !password) {
      return Response.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const existingUser = getMockUserByEmail(email);
      if (existingUser && existingUser.isVerified) {
        return Response.json(
          { message: "User with this email already exists and is verified." },
          { status: 400 }
        );
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Save OTP and temporary user data
      saveMockOtp(email, otp, {
        name,
        email,
        password: hashedPassword,
        role: targetRole,
      });

      // Dispatch SMTP Email
      const emailRes = await sendOtpEmail(email, name, otp);
      if (!emailRes.success) {
        return Response.json(
          { message: "Failed to send OTP to this email. Please enter a real reachable email address." },
          { status: 502 }
        );
      }

      // Print fallback in console log for quick developer testing
      console.log(`[TEST MODE] - Secure verification key generated for ${email}: [ ${otp} ]`);

      return Response.json(
        {
          message: "Verification OTP dispatched successfully!",
          email,
          smtpSent: emailRes.success,
        },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return Response.json(
        { message: "User with this email already exists." },
        { status: 400 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    if (existingUser) {
      // Re-register unverified user
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.otpCode = otp;
      existingUser.otpExpires = otpExpires;
      await existingUser.save();
    } else {
      // Create new unverified user record
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: targetRole,
        isVerified: false,
        otpCode: otp,
        otpExpires,
      });
    }

    // Dispatch SMTP Email
    const emailRes = await sendOtpEmail(email, name, otp);
    if (!emailRes.success) {
      return Response.json(
        { message: "Failed to send OTP to this email. Please enter a real reachable email address." },
        { status: 502 }
      );
    }

    console.log(`[PRODUCTION MODE] - Secure verification key generated for ${email}: [ ${otp} ]`);

    return Response.json(
      {
        message: "Verification OTP dispatched successfully!",
        email,
        smtpSent: emailRes.success,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Register API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
