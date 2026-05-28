export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUsers, updateMockUserSubscriptionDirect, deleteMockUser, getMockUserById } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// GET: Retrieve all users list (Admin only)
export async function GET(request) {
  try {
    await dbConnect();
    
    // Auth Check
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json({ message: "Unauthorized: Missing Token" }, { status: 401 });
    }
    
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return Response.json({ message: "Unauthorized: Invalid Token" }, { status: 401 });
    }
    
    const { role } = decoded;
    if (role !== "admin") {
      return Response.json({ message: "Forbidden: Administrative role required" }, { status: 403 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const users = getMockUsers().map((u) => {
        const copy = { ...u };
        delete copy.password;
        return copy;
      });
      return Response.json({ users }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    return Response.json({ users }, { status: 200 });
  } catch (error) {
    console.error("GET Admin Users Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}

// PUT: Modify user details directly (subscription, role)
export async function PUT(request) {
  try {
    await dbConnect();
    
    // Auth Check
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json({ message: "Unauthorized: Missing Token" }, { status: 401 });
    }
    
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return Response.json({ message: "Unauthorized: Invalid Token" }, { status: 401 });
    }
    
    const { role: requesterRole } = decoded;
    if (requesterRole !== "admin") {
      return Response.json({ message: "Forbidden: Administrative role required" }, { status: 403 });
    }

    const { userId, plan, status, expiresAt, role } = await request.json();

    if (!userId) {
      return Response.json({ message: "User ID is required" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const user = getMockUserById(userId);
      if (!user) {
        return Response.json({ message: "User not found" }, { status: 404 });
      }

      if (plan && status) {
        updateMockUserSubscriptionDirect(userId, plan, status, expiresAt);
      }

      if (role) {
        user.role = role;
      }

      const userResponse = { ...user };
      delete userResponse.password;

      return Response.json({ message: "User settings manually updated", user: userResponse }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findById(userId);
    if (!user) {
      return Response.json({ message: "User not found" }, { status: 404 });
    }

    if (plan && status) {
      user.subscription = {
        plan,
        status,
        startDate: user.subscription?.startDate || new Date(),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      };
    }

    if (role) {
      user.role = role;
    }

    await user.save();

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      profileImage: user.profileImage,
      subscription: user.subscription,
      isVerified: user.isVerified,
    };

    return Response.json({ message: "User settings manually updated", user: userResponse }, { status: 200 });
  } catch (error) {
    console.error("PUT Admin User Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}

// DELETE: Delete a user account (Admin only)
export async function DELETE(request) {
  try {
    await dbConnect();
    
    // Auth Check
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json({ message: "Unauthorized: Missing Token" }, { status: 401 });
    }
    
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return Response.json({ message: "Unauthorized: Invalid Token" }, { status: 401 });
    }
    
    const { id: requesterId, role } = decoded;
    if (role !== "admin") {
      return Response.json({ message: "Forbidden: Administrative role required" }, { status: 403 });
    }

    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");

    if (!userId) {
      return Response.json({ message: "User ID is required" }, { status: 400 });
    }

    if (userId === requesterId) {
      return Response.json({ message: "Self-deletion safety: You cannot delete your own admin account" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const deleted = deleteMockUser(userId);
      if (!deleted) {
        return Response.json({ message: "User not found" }, { status: 404 });
      }
      return Response.json({ message: "User account deleted successfully" }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return Response.json({ message: "User not found" }, { status: 404 });
    }

    return Response.json({ message: "User account deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE Admin User Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
