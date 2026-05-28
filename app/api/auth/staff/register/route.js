import dbConnect from "@/lib/db";
import User from "@/models/User";
import {
  getMockUserByEmail,
  addMockUser,
  countVerifiedMockAdmins,
  createMockPendingStaffSignup,
  getMockPendingStaffSignup,
  deleteMockPendingStaffSignup,
} from "@/lib/mockDb";
import { sendOtpEmail } from "@/lib/mail";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const pendingReal = global.pendingRealStaffSignups || (global.pendingRealStaffSignups = {});

function genOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function normalizeAadhaarLast4(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.slice(-4);
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const action = body.action || "initiate";

    if (action === "initiate") {
      const { name, email, password, role, dob, aadhaarLast4, sponsorAdminEmail } = body;
      const staffRole = role === "admin" ? "admin" : "teacher";

      if (!name || !email || !password) {
        return Response.json({ message: "Name, email and password are required" }, { status: 400 });
      }
      if (password.length < 6) {
        return Response.json({ message: "Password must be at least 6 characters" }, { status: 400 });
      }
      if (staffRole === "admin" && (!dob || !aadhaarLast4)) {
        return Response.json({ message: "DOB and Aadhaar last 4 digits are required for admin signup" }, { status: 400 });
      }

      const candidateOtp = genOtp();
      const expires = Date.now() + 10 * 60 * 1000;

      if (global.useMockDb) {
        const existing = getMockUserByEmail(email);
        if (existing?.isVerified) {
          return Response.json({ message: "User with this email already exists" }, { status: 400 });
        }

        let sponsorOtp = null;
        let sponsorRequired = false;
        let sponsorEmail = null;
        const adminCount = countVerifiedMockAdmins();
        if (staffRole === "admin" && adminCount > 0) {
          if (!sponsorAdminEmail) {
            return Response.json({ message: "Existing admin email is required to approve new admin signup" }, { status: 400 });
          }
          const sponsor = getMockUserByEmail(sponsorAdminEmail);
          if (!sponsor || sponsor.role !== "admin" || !sponsor.isVerified) {
            return Response.json({ message: "Sponsor admin email not found" }, { status: 404 });
          }
          sponsorRequired = true;
          sponsorEmail = sponsor.email;
          sponsorOtp = genOtp();
        }

        const candidateMail = await sendOtpEmail(email, name, candidateOtp);
        if (!candidateMail.success) {
          return Response.json({ message: "Failed to send OTP to candidate email. Use a real email address." }, { status: 502 });
        }

        if (sponsorRequired) {
          const sponsorMail = await sendOtpEmail(
            sponsorEmail,
            "Admin Approver",
            sponsorOtp
          );
          if (!sponsorMail.success) {
            return Response.json({ message: "Failed to send approval OTP to existing admin email." }, { status: 502 });
          }
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const rec = createMockPendingStaffSignup({
          name,
          email,
          password: hashedPassword,
          role: staffRole,
          dob: staffRole === "admin" ? dob : null,
          aadhaarLast4: staffRole === "admin" ? normalizeAadhaarLast4(aadhaarLast4) : null,
          sponsorRequired,
          sponsorEmail,
          candidateOtp,
          sponsorOtp,
          expires,
        });

        return Response.json({
          message: sponsorRequired
            ? "OTP sent to your email and sponsor admin email"
            : "OTP sent to your email",
          signupId: rec.id,
          sponsorRequired,
        });
      }

      const existing = await User.findOne({ email: email.toLowerCase().trim() });
      if (existing?.isVerified) {
        return Response.json({ message: "User with this email already exists" }, { status: 400 });
      }

      let sponsorOtp = null;
      let sponsorRequired = false;
      let sponsorEmail = null;
      const adminCount = await User.countDocuments({ role: "admin", isVerified: true });
      if (staffRole === "admin" && adminCount > 0) {
        if (!sponsorAdminEmail) {
          return Response.json({ message: "Existing admin email is required to approve new admin signup" }, { status: 400 });
        }
        const sponsor = await User.findOne({
          email: sponsorAdminEmail.toLowerCase().trim(),
          role: "admin",
          isVerified: true,
        });
        if (!sponsor) {
          return Response.json({ message: "Sponsor admin email not found" }, { status: 404 });
        }
        sponsorRequired = true;
        sponsorEmail = sponsor.email;
        sponsorOtp = genOtp();
      }

      const candidateMail = await sendOtpEmail(email, name, candidateOtp);
      if (!candidateMail.success) {
        return Response.json({ message: "Failed to send OTP to candidate email. Use a real email address." }, { status: 502 });
      }
      if (sponsorRequired) {
        const sponsorMail = await sendOtpEmail(
          sponsorEmail,
          "Admin Approver",
          sponsorOtp
        );
        if (!sponsorMail.success) {
          return Response.json({ message: "Failed to send approval OTP to existing admin email." }, { status: 502 });
        }
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const signupId = `staff_signup_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      pendingReal[signupId] = {
        name,
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: staffRole,
        dob: staffRole === "admin" ? dob : null,
        aadhaarLast4: staffRole === "admin" ? normalizeAadhaarLast4(aadhaarLast4) : null,
        sponsorRequired,
        sponsorEmail,
        candidateOtp,
        sponsorOtp,
        expires,
      };

      return Response.json({
        message: sponsorRequired
          ? "OTP sent to your email and sponsor admin email"
          : "OTP sent to your email",
        signupId,
        sponsorRequired,
      });
    }

    if (action === "verify") {
      const { signupId, otp, sponsorOtp } = body;
      if (!signupId || !otp) {
        return Response.json({ message: "signupId and OTP are required" }, { status: 400 });
      }

      if (global.useMockDb) {
        const rec = getMockPendingStaffSignup(signupId);
        if (!rec) return Response.json({ message: "Signup session expired or not found" }, { status: 404 });
        if (Date.now() > rec.expires) {
          deleteMockPendingStaffSignup(signupId);
          return Response.json({ message: "OTP expired. Please start again." }, { status: 400 });
        }
        if (rec.candidateOtp !== otp) {
          return Response.json({ message: "Invalid OTP for candidate email." }, { status: 400 });
        }
        if (rec.sponsorRequired && rec.sponsorOtp !== sponsorOtp) {
          return Response.json({ message: "Invalid sponsor admin OTP." }, { status: 400 });
        }

        const user = addMockUser({
          name: rec.name,
          email: rec.email,
          password: rec.password,
          role: rec.role,
          isVerified: true,
          adminSecurity:
            rec.role === "admin"
              ? { dob: new Date(rec.dob), aadhaarLast4: rec.aadhaarLast4 }
              : undefined,
        });
        deleteMockPendingStaffSignup(signupId);

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
        const userResponse = { ...user };
        delete userResponse.password;
        return Response.json({ message: "Staff account verified", token, user: userResponse }, { status: 200 });
      }

      const rec = pendingReal[signupId];
      if (!rec) return Response.json({ message: "Signup session expired or not found" }, { status: 404 });
      if (Date.now() > rec.expires) {
        delete pendingReal[signupId];
        return Response.json({ message: "OTP expired. Please start again." }, { status: 400 });
      }
      if (rec.candidateOtp !== otp) {
        return Response.json({ message: "Invalid OTP for candidate email." }, { status: 400 });
      }
      if (rec.sponsorRequired && rec.sponsorOtp !== sponsorOtp) {
        return Response.json({ message: "Invalid sponsor admin OTP." }, { status: 400 });
      }

      let user = await User.findOne({ email: rec.email });
      if (user?.isVerified) {
        delete pendingReal[signupId];
        return Response.json({ message: "User already exists" }, { status: 400 });
      }

      if (!user) {
        user = await User.create({
          name: rec.name,
          email: rec.email,
          password: rec.password,
          role: rec.role,
          isVerified: true,
          adminSecurity:
            rec.role === "admin"
              ? { dob: new Date(rec.dob), aadhaarLast4: rec.aadhaarLast4 }
              : undefined,
        });
      } else {
        user.name = rec.name;
        user.password = rec.password;
        user.role = rec.role;
        user.isVerified = true;
        if (rec.role === "admin") {
          user.adminSecurity = { dob: new Date(rec.dob), aadhaarLast4: rec.aadhaarLast4 };
        }
        user.otpCode = "";
        user.otpExpires = undefined;
        await user.save();
      }

      delete pendingReal[signupId];
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
      const userResponse = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        profileImage: user.profileImage,
      };
      return Response.json({ message: "Staff account verified", token, user: userResponse }, { status: 200 });
    }

    return Response.json({ message: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Staff register API error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
