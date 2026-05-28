export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUserById } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

export async function GET(request) {
  try {
    await dbConnect();
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json(
        { message: "Access denied. No token provided." },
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

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const user = getMockUserById(decoded.id);
      if (!user) {
        return Response.json(
          { message: "User not found." },
          { status: 404 }
        );
      }
      
      const userResponse = { ...user };
      delete userResponse.password;

      return Response.json(
        {
          message: "Profile retrieved successfully (Mock Sandbox)",
          user: userResponse,
        },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return Response.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    return Response.json(
      {
        message: "Profile retrieved successfully",
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Profile API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
