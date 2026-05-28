import dbConnect from "@/lib/db";
import User from "@/models/User";
import { updateMockUserProfile } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

export async function POST(request) {
  try {
    await dbConnect();
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json(
        { message: "Access denied. No session token provided." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return Response.json(
        { message: "Invalid or expired session token." },
        { status: 401 }
      );
    }

    const userId = decoded.id;
    const { name, bio, profileImage } = await request.json();

    if (!name) {
      return Response.json(
        { message: "Name is a required field." },
        { status: 400 }
      );
    }

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const updatedUser = updateMockUserProfile(userId, { name, bio, profileImage });
      if (!updatedUser) {
        return Response.json({ message: "User profile not found." }, { status: 404 });
      }

      const userResponse = { ...updatedUser };
      delete userResponse.password;

      return Response.json(
        {
          message: "Profile settings synchronized successfully! (Mock Sandbox)",
          user: userResponse,
        },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findById(userId);
    if (!user) {
      return Response.json({ message: "User profile not found." }, { status: 404 });
    }

    // Apply updates
    user.name = name;
    user.bio = bio || "";
    if (profileImage) {
      user.profileImage = profileImage;
    }
    await user.save();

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
        message: "Profile settings updated successfully!",
        user: userResponse,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Profile update error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
