import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserByEmail, saveMockOtp } from "@/lib/mockDb";
import { sendOtpEmail } from "@/lib/mail";

function matchesAdminKyc(user, dob, aadhaarLast4) {
  const inputLast4 = String(aadhaarLast4 || "").replace(/\D/g, "").slice(-4);
  const storedLast4 = String(user?.adminSecurity?.aadhaarLast4 || "").replace(/\D/g, "").slice(-4);
  const dobOk =
    dob &&
    user?.adminSecurity?.dob &&
    new Date(user.adminSecurity.dob).toISOString().slice(0, 10) === new Date(dob).toISOString().slice(0, 10);
  const aadhaarOk = inputLast4 && storedLast4 && inputLast4 === storedLast4;
  return dobOk || aadhaarOk;
}

export async function POST(request) {
  try {
    await dbConnect();
    const { email, dob, aadhaarLast4 } = await request.json();

    if (!email || (!dob && !aadhaarLast4)) {
      return Response.json({ message: "Email and either DOB or Aadhaar last 4 are required" }, { status: 400 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    if (global.useMockDb) {
      const user = getMockUserByEmail(email);
      if (!user || user.role !== "admin" || !user.isVerified) {
        return Response.json({ message: "Verified admin account not found" }, { status: 404 });
      }
      if (!matchesAdminKyc(user, dob, aadhaarLast4)) {
        return Response.json({ message: "Admin identity verification failed (DOB/Aadhaar mismatch)" }, { status: 403 });
      }

      const mailRes = await sendOtpEmail(email, user.name, otp);
      if (!mailRes.success) {
        return Response.json({ message: "Failed to deliver OTP. Provide a real reachable email." }, { status: 502 });
      }

      saveMockOtp(email, otp, { email, resetAction: true });
      return Response.json({ message: "Admin reset OTP sent successfully" }, { status: 200 });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim(), role: "admin", isVerified: true });
    if (!user) {
      return Response.json({ message: "Verified admin account not found" }, { status: 404 });
    }
    if (!matchesAdminKyc(user, dob, aadhaarLast4)) {
      return Response.json({ message: "Admin identity verification failed (DOB/Aadhaar mismatch)" }, { status: 403 });
    }

    const mailRes = await sendOtpEmail(email, user.name, otp);
    if (!mailRes.success) {
      return Response.json({ message: "Failed to deliver OTP. Provide a real reachable email." }, { status: 502 });
    }

    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    return Response.json({ message: "Admin reset OTP sent successfully" }, { status: 200 });
  } catch (error) {
    console.error("Admin forgot-password API error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
