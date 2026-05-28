import dbConnect from "@/lib/db";
import Enrollment from "@/models/Enrollment";
import Course from "@/models/Course";
import User from "@/models/User";
import {
  getMockEnrollment,
  addMockEnrollment,
  completeMockLesson,
  getMockUserById,
  getMockCourses,
} from "@/lib/mockDb";
import jwt from "jsonwebtoken";
import crypto from "crypto";

function hasActivePaidSubscription(user) {
  if (!user?.subscription) return false;
  const isPaidPlan =
    user.subscription.plan === "Premium" || user.subscription.plan === "Pro";
  const isActive = user.subscription.status === "active";
  return isPaidPlan && isActive;
}

export async function POST(request) {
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

    const userId = decoded.id;
    const body = await request.json();
    const { courseId, action } = body;

    if (!courseId) {
      return Response.json({ message: "Course ID is required" }, { status: 400 });
    }

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      if (action === "enroll") {
        const user = getMockUserById(userId);
        const course = getMockCourses().find((c) => c._id === courseId);

        if (!course) {
          return Response.json({ message: "Course not found" }, { status: 404 });
        }

        const isPaidCourse = Number(course.price || 0) > 0;
        if (isPaidCourse && !hasActivePaidSubscription(user)) {
          return Response.json(
            {
              message:
                "This is a paid course. Please activate Premium or Pro subscription to enroll.",
              requiresSubscription: true,
            },
            { status: 402 }
          );
        }

        const enrollment = addMockEnrollment(userId, courseId);
        return Response.json(
          { message: "Enrolled in course successfully! (Mock Sandbox)", enrollment },
          { status: 201 }
        );
      }

      if (action === "complete_lesson") {
        const { lessonTitle } = body;
        if (!lessonTitle) {
          return Response.json({ message: "Lesson title is required" }, { status: 400 });
        }

        const res = completeMockLesson(userId, courseId, lessonTitle);
        if (!res) {
          return Response.json({ message: "Enrollment record not found" }, { status: 404 });
        }

        return Response.json(
          {
            message: "Progress updated successfully! (Mock Sandbox)",
            enrollment: res.enrollment,
            certIssued: res.certIssued,
            certificate: res.certificate,
          },
          { status: 200 }
        );
      }

      return Response.json({ message: "Invalid action" }, { status: 400 });
    }

    // STANDARD PATH: Mongoose DB
    if (action === "enroll") {
      const course = await Course.findById(courseId);
      if (!course) {
        return Response.json({ message: "Course not found" }, { status: 404 });
      }

      const user = await User.findById(userId);
      if (!user) {
        return Response.json({ message: "User account not found" }, { status: 404 });
      }

      const isPaidCourse = Number(course.price || 0) > 0;
      if (isPaidCourse && !hasActivePaidSubscription(user)) {
        return Response.json(
          {
            message:
              "This is a paid course. Please activate Premium or Pro subscription to enroll.",
            requiresSubscription: true,
          },
          { status: 402 }
        );
      }

      const existingEnrollment = await Enrollment.findOne({ userId, courseId });
      if (existingEnrollment) {
        return Response.json(
          { message: "Already enrolled in this course", enrollment: existingEnrollment },
          { status: 200 }
        );
      }

      const enrollment = await Enrollment.create({
        userId,
        courseId,
        completedLessons: [],
      });

      return Response.json(
        { message: "Enrolled in course successfully!", enrollment },
        { status: 201 }
      );
    }

    if (action === "complete_lesson") {
      const { lessonTitle } = body;
      if (!lessonTitle) {
        return Response.json({ message: "Lesson title/identifier is required" }, { status: 400 });
      }

      const enrollment = await Enrollment.findOne({ userId, courseId });
      if (!enrollment) {
        return Response.json({ message: "Enrollment record not found" }, { status: 404 });
      }

      if (!enrollment.completedLessons.includes(lessonTitle)) {
        enrollment.completedLessons.push(lessonTitle);
      }

      const course = await Course.findById(courseId);
      if (!course) {
        return Response.json({ message: "Course associated with enrollment not found" }, { status: 404 });
      }

      let totalLessons = 0;
      course.modules.forEach((mod) => {
        totalLessons += mod.lessons.length;
      });

      let certIssued = false;
      let certificate = null;

      if (enrollment.completedLessons.length >= totalLessons && enrollment.status !== "completed") {
        enrollment.status = "completed";
        
        if (!enrollment.certificateIssued) {
          enrollment.certificateIssued = true;
          certIssued = true;

          const hashInput = `${userId}-${courseId}-${Date.now()}`;
          const certificateHash = crypto.createHash("sha256").update(hashInput).digest("hex").slice(0, 16).toUpperCase();

          certificate = {
            courseId: course._id,
            courseTitle: course.title,
            issueDate: new Date(),
            hash: `CERT-AI-${certificateHash}`,
          };

          await User.findByIdAndUpdate(userId, {
            $push: { certificates: certificate },
          });
        }
      }

      await enrollment.save();

      return Response.json(
        {
          message: "Progress updated successfully!",
          enrollment,
          certIssued,
          certificate,
        },
        { status: 200 }
      );
    }

    return Response.json({ message: "Invalid action specified" }, { status: 400 });
  } catch (error) {
    console.error("Enrollment API error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
