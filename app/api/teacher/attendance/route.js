import dbConnect from "@/lib/db";
import Attendance from "@/models/Attendance";
import { getMockAttendance, addMockAttendance } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

async function getAuthUser(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  
  const token = authHeader.split(" ")[1];
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export async function GET(request) {
  try {
    await dbConnect();
    const user = await getAuthUser(request);
    if (!user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const courseId = searchParams.get("courseId");

    // Standard security: a student can only fetch their own attendance!
    if (user.role === "student" && userId && userId !== user.id) {
      return Response.json({ message: "Access Denied" }, { status: 403 });
    }

    const targetUserId = user.role === "student" ? user.id : userId;

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const attendance = getMockAttendance(targetUserId || null, courseId || null);
      return Response.json({ attendance }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const query = {};
    if (targetUserId) query.userId = targetUserId;
    if (courseId) query.courseId = courseId;

    const attendance = await Attendance.find(query).sort({ date: -1 });
    return Response.json({ attendance }, { status: 200 });
  } catch (error) {
    console.error("GET attendance API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const user = await getAuthUser(request);
    
    // Authorization: Only admin and teacher can log attendance
    if (!user || (user.role !== "admin" && user.role !== "teacher")) {
      return Response.json(
        { message: "Access Denied: Only teachers can log attendance" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { userId, courseId, date, status } = body;

    if (!userId || !courseId || !date || !status) {
      return Response.json(
        { message: "Missing required fields: userId, courseId, date, status" },
        { status: 400 }
      );
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const record = addMockAttendance({
        userId,
        courseId,
        date,
        status,
        loggedBy: user.id,
      });
      return Response.json({ success: true, attendance: record }, { status: 201 });
    }

    // STANDARD PATH: Mongoose DB
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Prevent duplicate logs on the same date for the same student/course
    let record = await Attendance.findOne({
      userId,
      courseId,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (record) {
      record.status = status;
      record.loggedBy = user.id;
      await record.save();
    } else {
      record = new Attendance({
        userId,
        courseId,
        date: new Date(date),
        status,
        loggedBy: user.id,
      });
      await record.save();
    }

    return Response.json({ success: true, attendance: record }, { status: 201 });
  } catch (error) {
    console.error("POST attendance API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
