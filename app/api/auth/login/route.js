import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserByEmail } from "@/lib/mockDb";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(request) {
  try {
    await dbConnect();
    const { email, password, role } = await request.json();

    if (!email || !password) {
      return Response.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const user = getMockUserByEmail(email);
      if (!user) {
        return Response.json(
          { message: "Invalid email or password" },
          { status: 401 }
        );
      }

      // Check role gate (Student vs Admin separation)
      if (role) {
        if (role === "student" && user.role !== "student" && user.role !== "teacher") {
          return Response.json(
            { message: `Access Denied: This account is registered as a ${user.role.toUpperCase()}. Please use the designated login page.` },
            { status: 403 }
          );
        } else if (role !== "student" && user.role !== role) {
          return Response.json(
            { message: `Access Denied: This account is registered as a ${user.role.toUpperCase()}. Please use the designated login page.` },
            { status: 403 }
          );
        }
      }

      // Compare password using bcrypt
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return Response.json(
          { message: "Invalid email or password" },
          { status: 401 }
        );
      }

      // Generate JWT Token
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      const userResponse = { ...user };
      delete userResponse.password;

      const roleLabel = user.role === "admin" ? "Admin" : user.role === "teacher" ? "Teacher" : "Student";
      return Response.json(
        {
          message: `${roleLabel} logged in successfully`,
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
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (role) {
      if (role === "student" && user.role !== "student" && user.role !== "teacher") {
        return Response.json(
          { message: `Access Denied: This account is registered as a ${user.role.toUpperCase()}. Please use the designated login page.` },
          { status: 403 }
        );
      } else if (role !== "student" && user.role !== role) {
        return Response.json(
          { message: `Access Denied: This account is registered as a ${user.role.toUpperCase()}. Please use the designated login page.` },
          { status: 403 }
        );
      }
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return Response.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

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

    const roleLabel = user.role === "admin" ? "Admin" : user.role === "teacher" ? "Teacher" : "Student";
    return Response.json(
      {
        message: `${roleLabel} logged in successfully`,
        token,
        user: userResponse,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
