export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getMockUsers } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

async function isStaff(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.role === "admin" || decoded.role === "teacher";
  } catch (err) {
    return false;
  }
}

export async function GET(request) {
  try {
    await dbConnect();
    
    // Check authorization
    const authorized = await isStaff(request);
    if (!authorized) {
      return Response.json(
        { message: "Access Denied: Only teachers and administrators can access student records" },
        { status: 403 }
      );
    }

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const users = getMockUsers();
      const students = users.filter((u) => u.role === "student");
      return Response.json({ students }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const students = await User.find({ role: "student" }).sort({ createdAt: -1 });
    return Response.json({ students }, { status: 200 });
  } catch (error) {
    console.error("GET teacher students API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
