import mongoose from "mongoose";

const CertificateSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  courseTitle: {
    type: String,
    required: true,
  },
  issueDate: {
    type: Date,
    default: Date.now,
  },
  hash: {
    type: String,
    required: true,
  },
});

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
    },
    role: {
      type: String,
      enum: ["student", "teacher", "admin"],
      default: "student",
    },
    earnings: {
      total: { type: Number, default: 0 },
      teacherShare: { type: Number, default: 0 },
      ownerShare: { type: Number, default: 0 },
    },
    bio: {
      type: String,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
    savedCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    enrolledCourses: [
      {
        type: String,
      },
    ],
    certificates: [CertificateSchema],
    subscription: {
      plan: {
        type: String,
        enum: ["Free", "Premium", "Pro"],
        default: "Free",
      },
      status: {
        type: String,
        enum: ["active", "expired", "pending"],
        default: "active",
      },
      startDate: {
        type: Date,
        default: Date.now,
      },
      expiresAt: {
        type: Date,
      },
    },
    
    // Real OTP verification fields
    isVerified: {
      type: Boolean,
      default: false,
    },
    otpCode: {
      type: String,
      default: "",
    },
    otpExpires: {
      type: Date,
    },
    adminSecurity: {
      dob: {
        type: Date,
      },
      aadhaarLast4: {
        type: String,
        trim: true,
      },
    },
    pendingPassword: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
