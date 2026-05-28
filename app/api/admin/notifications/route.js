export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";
import { addMockNotification } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// POST: Broadcast announcements or target notifications
export async function POST(request) {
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

    const { userId, title, message } = await request.json();

    if (!title || !message) {
      return Response.json({ message: "Notification title and message are required" }, { status: 400 });
    }

    const isGlobal = !userId || userId === "" || userId === "all";

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const targetId = isGlobal ? null : userId;
      const newNotify = addMockNotification(targetId, title, message);
      return Response.json({ 
        message: isGlobal ? "Broadcast notification dispatched successfully" : "Direct notification sent successfully", 
        notification: newNotify 
      }, { status: 201 });
    }

    // STANDARD PATH: Mongoose DB
    const newNotify = await Notification.create({
      userId: isGlobal ? null : userId,
      title,
      message,
      read: false,
      readBy: [],
    });

    return Response.json({ 
      message: isGlobal ? "Broadcast notification dispatched successfully" : "Direct notification sent successfully", 
      notification: newNotify 
    }, { status: 201 });
  } catch (error) {
    console.error("POST Admin Notification Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
