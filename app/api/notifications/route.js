export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";
import { getMockNotifications, markMockNotificationRead } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// GET: Fetch notification list for logged-in user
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
    
    const { id: userId } = decoded;

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const rawNotifications = getMockNotifications(userId);
      const notifications = rawNotifications.map((n) => {
        const isRead = n.userId === null ? n.readBy.includes(userId) : n.read;
        return {
          _id: n._id,
          userId: n.userId,
          title: n.title,
          message: n.message,
          read: isRead,
          createdAt: n.createdAt,
        };
      });
      return Response.json({ notifications }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const rawNotifications = await Notification.find({
      $or: [{ userId }, { userId: null }]
    }).sort({ createdAt: -1 });

    const notifications = rawNotifications.map((n) => {
      const isRead = n.userId === null ? n.readBy.includes(userId) : n.read;
      return {
        _id: n._id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        read: isRead,
        createdAt: n.createdAt,
      };
    });

    return Response.json({ notifications }, { status: 200 });
  } catch (error) {
    console.error("GET Notifications Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}

// PUT: Mark a notification as read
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
    
    const { id: userId } = decoded;
    const { notificationId } = await request.json();

    if (!notificationId) {
      return Response.json({ message: "Notification ID is required" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const updated = markMockNotificationRead(notificationId, userId);
      if (!updated) {
        return Response.json({ message: "Notification not found" }, { status: 404 });
      }
      return Response.json({ message: "Notification marked read", success: true }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return Response.json({ message: "Notification not found" }, { status: 404 });
    }

    if (notification.userId === null) {
      // Global Broadcast: append user ID to readBy array if not exists
      if (!notification.readBy.includes(userId)) {
        notification.readBy.push(userId);
      }
    } else {
      // Targeted: set direct read flag
      notification.read = true;
    }

    await notification.save();
    return Response.json({ message: "Notification marked read", success: true }, { status: 200 });
  } catch (error) {
    console.error("PUT Notifications Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
