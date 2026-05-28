import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUsers, saveMockOtp } from "@/lib/mockDb";
import { sendOtpEmail } from "@/lib/mail";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    await dbConnect();
    const { email, dob, aadhaar, newPassword } = await request.json();

    if (!email || !dob || !aadhaar || !newPassword) {
      return Response.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return Response.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    if (aadhaar.length !== 12 || !/^\d+$/.test(aadhaar)) {
      return Response.json(
        { message: "Aadhaar must be a valid 12-digit number" },
        { status: 400 }
      );
    }

    const clientDob = new Date(dob);
    if (isNaN(clientDob.getTime())) {
      return Response.json(
        { message: "Please enter a valid Date of Birth" },
        { status: 400 }
      );
    }

    const aadhaarLast4 = aadhaar.slice(-4);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const mockUsers = getMockUsers();
      const user = mockUsers.find((u) => u.email === email && u.role === "admin");
      if (!user) {
        return Response.json(
          { message: "No Administrator account found with this email address." },
          { status: 404 }
        );
      }

      if (!user.adminSecurity || !user.adminSecurity.dob || !user.adminSecurity.aadhaarLast4) {
        return Response.json(
          { message: "Security parameters not found for this Administrator. Reset via Database." },
          { status: 403 }
        );
      }

      const dbDateStr = new Date(user.adminSecurity.dob).toISOString().slice(0, 10);
      const clientDateStr = clientDob.toISOString().slice(0, 10);

      if (dbDateStr !== clientDateStr || user.adminSecurity.aadhaarLast4 !== aadhaarLast4) {
        return Response.json(
          { message: "Security details verification failed. Aadhaar or Date of Birth does not match." },
          { status: 401 }
        );
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      // Save OTP + pending fields in mockDb otps
      saveMockOtp(email, otp, {
        email,
        pendingPassword: hashedPassword,
        adminRecovery: true,
      });

      const mailRes = await sendOtpEmail(email, user.name, otp);
      if (!mailRes.success) {
        return Response.json(
          { message: "Failed to deliver recovery OTP to email. Please check if email is reachable." },
          { status: 502 }
        );
      }

      console.log(`[ADMIN RECOVERY TEST] - Password reset key sent to ${email}: [ ${otp} ]`);
      return Response.json(
        {
          message: "Verification OTP dispatched to your registered email address successfully.",
          email,
          smtpSent: true,
        },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findOne({ email, role: "admin" });
    if (!user) {
      return Response.json(
        { message: "No Administrator account found with this email address." },
        { status: 404 }
      );
    }

    if (!user.adminSecurity || !user.adminSecurity.dob || !user.adminSecurity.aadhaarLast4) {
      return Response.json(
        { message: "Security parameters not configured for this Administrator record." },
        { status: 403 }
      );
    }

    const dbDateStr = new Date(user.adminSecurity.dob).toISOString().slice(0, 10);
    const clientDateStr = clientDob.toISOString().slice(0, 10);

    if (dbDateStr !== clientDateStr || user.adminSecurity.aadhaarLast4 !== aadhaarLast4) {
      return Response.json(
        { message: "Security details verification failed. Aadhaar or Date of Birth does not match." },
        { status: 401 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.pendingPassword = hashedPassword;
    await user.save();

    const mailRes = await sendOtpEmail(email, user.name, otp);
    if (!mailRes.success) {
      return Response.json(
        { message: "Failed to deliver recovery OTP to email. Please check if email is reachable." },
        { status: 502 }
      );
    }

    console.log(`[ADMIN RECOVERY PRODUCTION] - Password reset key sent to ${email}: [ ${otp} ]`);
    return Response.json(
      {
        message: "Verification OTP dispatched to your registered email address successfully.",
        email,
        smtpSent: true,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Admin forgot password route error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
