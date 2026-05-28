import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserByEmail } from "@/lib/mockDb";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    await dbConnect();
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return Response.json(
        { message: "Email and verification OTP code are required" },
        { status: 400 }
      );
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const record = global.mockDb.otps[email];
      if (!record || !record.adminRecovery) {
        return Response.json(
          { message: "No active password recovery request found for this email address." },
          { status: 400 }
        );
      }

      if (Date.now() > record.expires) {
        delete global.mockDb.otps[email];
        // Save database
        const dbFilePath = path.join(process.cwd(), "data", "db.json");
        fs.writeFileSync(dbFilePath, JSON.stringify(global.mockDb, null, 2), "utf8");
        return Response.json(
          { message: "Verification OTP has expired. Please request a new one." },
          { status: 400 }
        );
      }

      if (record.otp !== otp) {
        return Response.json(
          { message: "Invalid verification code." },
          { status: 400 }
        );
      }

      const user = getMockUserByEmail(email);
      if (!user) {
        return Response.json(
          { message: "Administrator profile not found." },
          { status: 400 }
        );
      }

      user.password = record.pendingPassword;
      delete global.mockDb.otps[email];

      // Save database to disk
      const dbFilePath = path.join(process.cwd(), "data", "db.json");
      fs.writeFileSync(dbFilePath, JSON.stringify(global.mockDb, null, 2), "utf8");

      return Response.json(
        { message: "Password updated successfully! Please sign in with your new credentials." },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findOne({ email, role: "admin" });
    if (!user) {
      return Response.json(
        { message: "Administrator profile not found." },
        { status: 400 }
      );
    }

    if (!user.otpCode || !user.pendingPassword) {
      return Response.json(
        { message: "No active password recovery request registered." },
        { status: 400 }
      );
    }

    if (Date.now() > new Date(user.otpExpires).getTime()) {
      user.otpCode = "";
      user.pendingPassword = "";
      await user.save();
      return Response.json(
        { message: "Verification OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (user.otpCode !== otp) {
      return Response.json(
        { message: "Invalid verification code." },
        { status: 400 }
      );
    }

    user.password = user.pendingPassword;
    user.pendingPassword = "";
    user.otpCode = "";
    user.otpExpires = undefined;
    await user.save();

    return Response.json(
      { message: "Password updated successfully! Please sign in with your new credentials." },
      { status: 200 }
    );

  } catch (error) {
    console.error("Admin reset password route error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
