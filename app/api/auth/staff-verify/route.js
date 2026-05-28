import dbConnect from "@/lib/db";
import User from "@/models/User";
import { verifyMockOtp } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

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
      const res = verifyMockOtp(email, otp);
      if (!res.success) {
        return Response.json(
          { message: res.message || "Invalid OTP code" },
          { status: 400 }
        );
      }

      // Generate JWT Token
      const token = jwt.sign(
        { id: res.user._id, role: res.user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      const userResponse = { ...res.user };
      delete userResponse.password;

      return Response.json(
        {
          message: "Profile activated successfully! Welcome to the staff panel.",
          token,
          user: userResponse,
        },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findOne({ email });
    if (!user) {
      return Response.json(
        { message: "Academic record not found. Please register first." },
        { status: 400 }
      );
    }

    if (user.isVerified) {
      return Response.json(
        { message: "This email has already been verified and activated." },
        { status: 400 }
      );
    }

    // Validate OTP expiry
    if (Date.now() > new Date(user.otpExpires).getTime()) {
      return Response.json(
        { message: "Security OTP has expired. Please signup again." },
        { status: 400 }
      );
    }

    // Validate OTP match
    if (user.otpCode !== otp) {
      return Response.json(
        { message: "Invalid security verification code." },
        { status: 400 }
      );
    }

    // Activate Account
    user.isVerified = true;
    user.otpCode = "";
    user.otpExpires = undefined;
    await user.save();

    // Generate JWT Token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      profileImage: user.profileImage,
      savedCourses: user.savedCourses,
      certificates: user.certificates,
    };

    return Response.json(
      {
        message: "Profile activated successfully! Welcome to the staff panel.",
        token,
        user: userResponse,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Staff verification API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
