import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserByEmail, updateMockUserPassword } from "@/lib/mockDb";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    await dbConnect();
    const { email, otp, newPassword } = await request.json();

    if (!email || !otp || !newPassword) {
      return Response.json({ message: "All fields are required" }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return Response.json({ message: "Password must be at least 6 characters long" }, { status: 400 });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // FALLBACK PATH: Resilient Mock DB
    if (global.useMockDb) {
      // Validate OTP
      const record = global.mockDb.otps[email];
      if (!record) {
        return Response.json({ message: "No verification request registered." }, { status: 400 });
      }
      if (Date.now() > record.expires) {
        delete global.mockDb.otps[email];
        delete global.mockDb.tempUsers[email];
        return Response.json({ message: "OTP has expired. Please try again." }, { status: 400 });
      }
      if (record.otp !== otp) {
        return Response.json({ message: "Invalid OTP code." }, { status: 400 });
      }

      // Update password in mock storage
      const success = updateMockUserPassword(email, hashedPassword);
      if (!success) {
        return Response.json({ message: "User account not found." }, { status: 404 });
      }

      // Clean up OTP record
      delete global.mockDb.otps[email];
      delete global.mockDb.tempUsers[email];

      return Response.json({ message: "Password updated successfully!" }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findOne({ email });
    if (!user) {
      return Response.json({ message: "User account not found." }, { status: 404 });
    }

    // Validate OTP matching and expiry
    if (user.otpCode !== otp) {
      return Response.json({ message: "Invalid OTP code." }, { status: 400 });
    }

    if (Date.now() > new Date(user.otpExpires).getTime()) {
      return Response.json({ message: "OTP has expired. Please try again." }, { status: 400 });
    }

    // Update password
    user.password = hashedPassword;
    user.otpCode = "";
    user.otpExpires = undefined;
    await user.save();

    return Response.json({ message: "Password updated successfully!" }, { status: 200 });

  } catch (error) {
    console.error("Reset password API error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
