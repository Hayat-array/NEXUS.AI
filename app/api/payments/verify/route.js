export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import Payment from "@/models/Payment";
import User from "@/models/User";
import Enrollment from "@/models/Enrollment";
import Notification from "@/models/Notification";
import { updateMockPaymentStatus, addMockNotification, getMockPayments } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// POST: Admin manual approval/rejection of payment receipts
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

    const { paymentId, status, feedback } = await request.json();

    if (!paymentId || !status) {
      return Response.json({ message: "Missing payment audit properties" }, { status: 400 });
    }

    if (!["verified", "rejected"].includes(status)) {
      return Response.json({ message: "Invalid audit status value" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const updatedPayment = updateMockPaymentStatus(paymentId, status, feedback);
      if (!updatedPayment) {
        return Response.json({ message: "Transaction proof not found" }, { status: 404 });
      }

      const notifTitle = status === "verified" ? "Plan Activated! 🚀" : "Payment Auditing Failed ⚠️";
      const notifMsg = status === "verified" 
        ? `Your manual payment of ₹${updatedPayment.amount} has been successfully verified! Your subscription is now updated to the ${updatedPayment.plan.toUpperCase()} tier.`
        : `Your billing proof was rejected by the admin. Reason: "${feedback || "Incorrect reference transaction hash"}". Please resubmit correct details.`;

      addMockNotification(updatedPayment.userId, notifTitle, notifMsg);

      return Response.json({ message: "Transaction audited successfully (Mock Sandbox)", payment: updatedPayment }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return Response.json({ message: "Transaction proof not found" }, { status: 404 });
    }

    payment.status = status;
    payment.feedback = feedback || "";
    payment.verifiedAt = new Date();
    await payment.save();

    const user = await User.findById(payment.userId);
    if (!user) {
      return Response.json({ message: "Associated user account not found" }, { status: 404 });
    }

    if (status === "verified") {
      // Activate user subscription
      user.subscription = {
        plan: payment.plan,
        status: "active",
        startDate: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30-day billing cycle
      };
      
      // Auto-enroll user in syllabus courses matching subscription tiers
      // 1. Premium & Pro get Deep Learning
      if (payment.plan === "Premium" || payment.plan === "Pro") {
        const courseId = "course_2_advanced_dl"; // Seeded ID
        if (!user.enrolledCourses.includes(courseId)) {
          user.enrolledCourses.push(courseId);
          
          const existEnroll = await Enrollment.findOne({ userId: user._id, courseId });
          if (!existEnroll) {
            await Enrollment.create({
              userId: user._id,
              courseId,
              completedLessons: [],
              status: "active",
              certificateIssued: false,
            });
          }
        }
      }
      // 2. Pro gets Next.js Fullstack
      if (payment.plan === "Pro") {
        const courseId = "course_3_nextjs_fullstack"; // Seeded ID
        if (!user.enrolledCourses.includes(courseId)) {
          user.enrolledCourses.push(courseId);
          
          const existEnroll = await Enrollment.findOne({ userId: user._id, courseId });
          if (!existEnroll) {
            await Enrollment.create({
              userId: user._id,
              courseId,
              completedLessons: [],
              status: "active",
              certificateIssued: false,
            });
          }
        }
      }

      await user.save();

      // Revenue Split Logic
      const amount = Number(payment.amount) || 0;
      const teachers = await User.find({ role: "teacher" });
      const owner = await User.findOne({ email: "hayatali123786@gmail.com" });

      if (teachers.length > 0) {
        const teacherShare = amount * 0.9;
        const ownerShare = amount * 0.1;

        // Credit first teacher
        const primaryTeacher = teachers[0];
        if (!primaryTeacher.earnings) {
          primaryTeacher.earnings = { total: 0, teacherShare: 0, ownerShare: 0 };
        }
        primaryTeacher.earnings.total = (primaryTeacher.earnings.total || 0) + teacherShare;
        primaryTeacher.earnings.teacherShare = (primaryTeacher.earnings.teacherShare || 0) + teacherShare;
        await primaryTeacher.save();

        // Credit owner
        if (owner) {
          if (!owner.earnings) {
            owner.earnings = { total: 0, teacherShare: 0, ownerShare: 0 };
          }
          owner.earnings.total = (owner.earnings.total || 0) + ownerShare;
          owner.earnings.ownerShare = (owner.earnings.ownerShare || 0) + ownerShare;
          await owner.save();
        }
      } else {
        // If no teachers, all goes to owner
        if (owner) {
          if (!owner.earnings) {
            owner.earnings = { total: 0, teacherShare: 0, ownerShare: 0 };
          }
          owner.earnings.total = (owner.earnings.total || 0) + amount;
          owner.earnings.ownerShare = (owner.earnings.ownerShare || 0) + amount;
          await owner.save();
        }
      }

      // Dispatch Success Notification
      await Notification.create({
        userId: user._id,
        title: "Plan Activated! 🚀",
        message: `Your manual payment of ₹${payment.amount} has been successfully verified! Your subscription is now updated to the ${payment.plan.toUpperCase()} tier.`,
        read: false,
      });

    } else {
      // Rejected path
      user.subscription.status = "expired";
      await user.save();

      // Dispatch Rejection Notification
      await Notification.create({
        userId: user._id,
        title: "Payment Auditing Failed ⚠️",
        message: `Your billing proof was rejected by the admin. Reason: "${feedback || "Incorrect reference transaction hash"}". Please resubmit correct details.`,
        read: false,
      });
    }

    return Response.json({ message: `Transaction proof audited: ${status}`, payment }, { status: 200 });
  } catch (error) {
    console.error("Payment Verification Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
