import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserByEmail, saveMockOtp } from "@/lib/mockDb";
import { sendOtpEmail } from "@/lib/mail";

export async function POST(request) {
  try {
    await dbConnect();
    const { email } = await request.json();

    if (!email) {
      return Response.json({ message: "Email address is required" }, { status: 400 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // FALLBACK PATH: Resilient Mock DB
    if (global.useMockDb) {
      const user = getMockUserByEmail(email);
      if (!user) {
        return Response.json({ message: "No account found with this email address." }, { status: 404 });
      }

      // Save OTP (reusing saveMockOtp with temporary flag)
      saveMockOtp(email, otp, { email, resetAction: true });

      // Send simulated email
      const mailRes = await sendOtpEmail(email, user.name, otp);
      if (!mailRes.success) {
        return Response.json(
          { message: "Failed to deliver OTP. Please use a real reachable email." },
          { status: 502 }
        );
      }
      console.log(`[PASSWORD RESET TEST] - Secure verification key generated for ${email}: [ ${otp} ]`);

      return Response.json({
        message: "Password reset OTP dispatched successfully!",
        email,
        smtpSent: mailRes.success
      }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findOne({ email });
    if (!user) {
      return Response.json({ message: "No account found with this email address." }, { status: 404 });
    }

    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.otpCode = otp;
    user.otpExpires = otpExpires;
    await user.save();

    const mailRes = await sendOtpEmail(email, user.name, otp);
    if (!mailRes.success) {
      return Response.json(
        { message: "Failed to deliver OTP. Please use a real reachable email." },
        { status: 502 }
      );
    }
    console.log(`[PASSWORD RESET PRODUCTION] - Secure verification key generated for ${email}: [ ${otp} ]`);

    return Response.json({
      message: "Password reset OTP dispatched successfully!",
      email,
      smtpSent: mailRes.success
    }, { status: 200 });

  } catch (error) {
    console.error("Forgot password API error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
