import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUsers, saveMockOtp } from "@/lib/mockDb";
import { sendOtpEmail } from "@/lib/mail";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    await dbConnect();
    const { name, email, password, role, dob, aadhaar } = await request.json();

    if (!name || !email || !password || !role) {
      return Response.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    if (role !== "teacher" && role !== "admin") {
      return Response.json(
        { message: "Invalid role specified for staff onboarding" },
        { status: 400 }
      );
    }

    let dobDate = null;
    let aadhaarLast4 = "";
    if (role === "admin") {
      if (!dob || !aadhaar) {
        return Response.json(
          { message: "Date of Birth and 12-digit Aadhaar Number are required for Administrator registration" },
          { status: 400 }
        );
      }
      if (aadhaar.length !== 12 || !/^\d+$/.test(aadhaar)) {
        return Response.json(
          { message: "Please enter a valid 12-digit Aadhaar Number" },
          { status: 400 }
        );
      }
      dobDate = new Date(dob);
      if (isNaN(dobDate.getTime())) {
        return Response.json(
          { message: "Please enter a valid Date of Birth" },
          { status: 400 }
        );
      }
      aadhaarLast4 = aadhaar.slice(-4);
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // FALLBACK PATH: Mock Database
    if (global.useMockDb) {
      const mockUsers = getMockUsers();
      const existingUser = mockUsers.find((u) => u.email === email);
      if (existingUser && existingUser.isVerified) {
        return Response.json(
          { message: "Account with this email already exists and is verified." },
          { status: 400 }
        );
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const tempUserData = {
        name,
        email,
        password: hashedPassword,
        role,
        isVerified: false,
      };

      if (role === "admin") {
        tempUserData.adminSecurity = {
          dob: dobDate,
          aadhaarLast4,
        };
      }

      if (role === "admin") {
        // Check if a verified admin exists
        const existingAdmin = mockUsers.find((u) => u.role === "admin" && u.isVerified);
        if (existingAdmin && existingAdmin.email) {
          // Dual admin approval mechanism
          const mailRes = await sendOtpEmail(existingAdmin.email, existingAdmin.name, otp);
          if (!mailRes.success) {
            return Response.json(
              { message: "Failed to send OTP to existing Administrator. Registration halted." },
              { status: 502 }
            );
          }
          saveMockOtp(email, otp, tempUserData);
          console.log(`[STAFF REGISTRATION TEST] - Multi-Admin verification key sent to ${existingAdmin.email}: [ ${otp} ]`);
          return Response.json(
            {
              message: "approval_pending",
              adminEmail: existingAdmin.email,
              smtpSent: true,
            },
            { status: 200 }
          );
        }
      }

      // Teacher signup or first Admin signup (own email verification)
      const mailRes = await sendOtpEmail(email, name, otp);
      if (!mailRes.success) {
        return Response.json(
          { message: "Failed to deliver OTP to the provided email. Please check if email is real and reachable." },
          { status: 502 }
        );
      }
      saveMockOtp(email, otp, tempUserData);
      console.log(`[STAFF REGISTRATION TEST] - Onboarding verification key sent to ${email}: [ ${otp} ]`);
      return Response.json(
        {
          message: "own_verification_sent",
          email,
          smtpSent: true,
        },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return Response.json(
        { message: "Account with this email already exists." },
        { status: 400 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    if (role === "admin") {
      const existingAdmin = await User.findOne({ role: "admin", isVerified: true });
      if (existingAdmin && existingAdmin.email) {
        // Dual admin approval mechanism
        const mailRes = await sendOtpEmail(existingAdmin.email, existingAdmin.name, otp);
        if (!mailRes.success) {
          return Response.json(
            { message: "Failed to send OTP to existing Administrator. Registration halted." },
            { status: 502 }
          );
        }

        if (existingUser) {
          existingUser.name = name;
          existingUser.password = hashedPassword;
          existingUser.role = role;
          existingUser.otpCode = otp;
          existingUser.otpExpires = otpExpires;
          existingUser.adminSecurity = { dob: dobDate, aadhaarLast4 };
          await existingUser.save();
        } else {
          await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            isVerified: false,
            otpCode: otp,
            otpExpires,
            adminSecurity: { dob: dobDate, aadhaarLast4 },
          });
        }

        console.log(`[STAFF REGISTRATION PRODUCTION] - Multi-Admin verification key sent to ${existingAdmin.email}: [ ${otp} ]`);
        return Response.json(
          {
            message: "approval_pending",
            adminEmail: existingAdmin.email,
            smtpSent: true,
          },
          { status: 200 }
        );
      }
    }

    // Teacher signup or first Admin signup (own email verification)
    const mailRes = await sendOtpEmail(email, name, otp);
    if (!mailRes.success) {
      return Response.json(
        { message: "Failed to deliver OTP to the provided email. Please check if email is real and reachable." },
        { status: 502 }
      );
    }

    if (existingUser) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.role = role;
      existingUser.otpCode = otp;
      existingUser.otpExpires = otpExpires;
      if (role === "admin") {
        existingUser.adminSecurity = { dob: dobDate, aadhaarLast4 };
      }
      await existingUser.save();
    } else {
      const newStaffFields = {
        name,
        email,
        password: hashedPassword,
        role,
        isVerified: false,
        otpCode: otp,
        otpExpires,
      };
      if (role === "admin") {
        newStaffFields.adminSecurity = { dob: dobDate, aadhaarLast4 };
      }
      await User.create(newStaffFields);
    }

    console.log(`[STAFF REGISTRATION PRODUCTION] - Onboarding verification key sent to ${email}: [ ${otp} ]`);
    return Response.json(
      {
        message: "own_verification_sent",
        email,
        smtpSent: true,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Staff signup API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
