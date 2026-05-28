import dbConnect from "@/lib/db";
import Mark from "@/models/Mark";
import { getMockMarks, addMockMark, updateMockMark, deleteMockMark } from "@/lib/mockDb";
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

    // Students can only query their own grades
    if (user.role === "student" && userId && userId !== user.id) {
      return Response.json({ message: "Access Denied" }, { status: 403 });
    }

    const targetUserId = user.role === "student" ? user.id : userId;

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const marks = getMockMarks(targetUserId || null, courseId || null);
      return Response.json({ marks }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const query = {};
    if (targetUserId) query.userId = targetUserId;
    if (courseId) query.courseId = courseId;

    const marks = await Mark.find(query).sort({ createdAt: -1 });
    return Response.json({ marks }, { status: 200 });
  } catch (error) {
    console.error("GET marks API error:", error);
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
    
    // Only teachers and admins can grade
    if (!user || (user.role !== "admin" && user.role !== "teacher")) {
      return Response.json(
        { message: "Access Denied: Only teachers and administrators can record marks" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { userId, courseId, subject, marksObtained, maxMarks, feedback } = body;

    if (!userId || !courseId || !subject || marksObtained === undefined || !maxMarks) {
      return Response.json(
        { message: "Missing required fields: userId, courseId, subject, marksObtained, maxMarks" },
        { status: 400 }
      );
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const record = addMockMark({
        userId,
        courseId,
        subject,
        marksObtained,
        maxMarks,
        feedback,
        gradedBy: user.id,
      });
      return Response.json({ success: true, mark: record }, { status: 201 });
    }

    // STANDARD PATH: Mongoose DB
    const record = new Mark({
      userId,
      courseId,
      subject,
      marksObtained: Number(marksObtained),
      maxMarks: Number(maxMarks),
      feedback: feedback || "",
      gradedBy: user.id,
    });
    await record.save();

    return Response.json({ success: true, mark: record }, { status: 201 });
  } catch (error) {
    console.error("POST marks API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await dbConnect();
    const user = await getAuthUser(request);
    
    // Only teachers and admins can update marks
    if (!user || (user.role !== "admin" && user.role !== "teacher")) {
      return Response.json(
        { message: "Access Denied: Only teachers can edit grades" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { markId, subject, marksObtained, maxMarks, feedback } = body;

    if (!markId) {
      return Response.json({ message: "Missing markId for update" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const record = updateMockMark(markId, { subject, marksObtained, maxMarks, feedback });
      if (!record) {
        return Response.json({ message: "Grade record not found" }, { status: 404 });
      }
      return Response.json({ success: true, mark: record }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const record = await Mark.findById(markId);
    if (!record) {
      return Response.json({ message: "Grade record not found" }, { status: 404 });
    }

    if (subject) record.subject = subject;
    if (marksObtained !== undefined) record.marksObtained = Number(marksObtained);
    if (maxMarks !== undefined) record.maxMarks = Number(maxMarks);
    if (feedback !== undefined) record.feedback = feedback;

    await record.save();
    return Response.json({ success: true, mark: record }, { status: 200 });
  } catch (error) {
    console.error("PUT marks API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await dbConnect();
    const user = await getAuthUser(request);
    
    // Only teachers and admins can delete marks
    if (!user || (user.role !== "admin" && user.role !== "teacher")) {
      return Response.json(
        { message: "Access Denied: Only teachers can delete grades" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const markId = searchParams.get("markId");

    if (!markId) {
      return Response.json({ message: "Missing markId parameter" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const success = deleteMockMark(markId);
      if (!success) {
        return Response.json({ message: "Grade record not found" }, { status: 404 });
      }
      return Response.json({ success: true }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const record = await Mark.findByIdAndDelete(markId);
    if (!record) {
      return Response.json({ message: "Grade record not found" }, { status: 404 });
    }

    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE marks API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
