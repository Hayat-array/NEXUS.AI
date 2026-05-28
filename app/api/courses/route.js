import dbConnect from "@/lib/db";
import Course from "@/models/Course";
import { getMockCourses, addMockCourse } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// Helper to check if user is admin or teacher (authorized staff)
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

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const courses = getMockCourses();
      return Response.json({ courses }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const courses = await Course.find({}).sort({ createdAt: -1 });
    return Response.json({ courses }, { status: 200 });
  } catch (error) {
    console.error("GET courses API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    
    // Check authorization
    const authorized = await isStaff(request);
    if (!authorized) {
      return Response.json(
        { message: "Access Denied: Only administrators and teachers can publish courses" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, category, difficulty, duration, instructor, price, thumbnail, videoUrl, modules } = body;

    if (!title || !description || !category || !difficulty || !duration || !instructor) {
      return Response.json(
        { message: "Title, description, category, difficulty, duration, and instructor are required fields" },
        { status: 400 }
      );
    }

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const newCourse = addMockCourse({
        title,
        description,
        category,
        difficulty,
        duration,
        instructor,
        price: Number(price) || 0,
        thumbnail: thumbnail || "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800",
        videoUrl: videoUrl || "https://www.w3schools.com/html/mov_bbb.mp4",
        resources: body.resources || [],
        modules: modules || [],
      });

      return Response.json(
        { message: "Course created successfully! (Mock Sandbox mode)", course: newCourse },
        { status: 201 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const newCourse = await Course.create({
      title,
      slug,
      description,
      category,
      difficulty,
      duration,
      instructor,
      price: Number(price) || 0,
      thumbnail: thumbnail || "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800",
      videoUrl: videoUrl || "https://www.w3schools.com/html/mov_bbb.mp4",
      resources: body.resources || [],
      modules: modules || [],
    });

    return Response.json(
      { message: "Course created successfully!", course: newCourse },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST course API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
