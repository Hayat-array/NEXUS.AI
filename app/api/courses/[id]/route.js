import dbConnect from "@/lib/db";
import Course from "@/models/Course";
import { getMockCourses, updateMockCourse, deleteMockCourse } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// Helper to check if user is admin
async function isAdmin(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.role === "admin";
  } catch (err) {
    return false;
  }
}

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const courses = getMockCourses();
      const course = courses.find((c) => c._id === id || c.slug === id);
      
      if (!course) {
        return Response.json({ message: "Course not found" }, { status: 404 });
      }
      return Response.json({ course }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    let course;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      course = await Course.findById(id);
    } else {
      course = await Course.findOne({ slug: id });
    }

    if (!course) {
      return Response.json({ message: "Course not found" }, { status: 404 });
    }

    return Response.json({ course }, { status: 200 });
  } catch (error) {
    console.error("GET single course error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const authorized = await isAdmin(request);
    if (!authorized) {
      return Response.json(
        { message: "Access Denied: Only administrators can modify courses" },
        { status: 403 }
      );
    }

    const body = await request.json();

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const updatedCourse = updateMockCourse(id, body);
      if (!updatedCourse) {
        return Response.json({ message: "Course not found" }, { status: 404 });
      }
      return Response.json(
        { message: "Course updated successfully! (Mock Sandbox)", course: updatedCourse },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return Response.json({ message: "Course not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Course updated successfully!", course: updatedCourse },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT course error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const authorized = await isAdmin(request);
    if (!authorized) {
      return Response.json(
        { message: "Access Denied: Only administrators can delete courses" },
        { status: 403 }
      );
    }

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const success = deleteMockCourse(id);
      if (!success) {
        return Response.json({ message: "Course not found" }, { status: 404 });
      }
      return Response.json(
        { message: "Course deleted successfully! (Mock Sandbox)" },
        { status: 200 }
      );
    }

    // STANDARD PATH: Mongoose DB
    const deletedCourse = await Course.findByIdAndDelete(id);
    if (!deletedCourse) {
      return Response.json({ message: "Course not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Course deleted successfully!" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE course error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
