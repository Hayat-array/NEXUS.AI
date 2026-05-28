export const dynamic = "force-dynamic";

import dbConnect from "@/lib/db";
import Payment from "@/models/Payment";
import User from "@/models/User";
import Notification from "@/models/Notification";
import { addMockPayment, getMockPayments, getMockUserById, addMockNotification } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

// GET: Retrieve payment history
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
    
    const { id: userId, role } = decoded;
    const url = new URL(request.url);
    const getAll = url.searchParams.get("all") === "true";

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      let payments = getMockPayments();
      if (role !== "admin" || !getAll) {
        payments = payments.filter((p) => p.userId === userId);
      }
      return Response.json({ payments }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    let payments;
    if (role === "admin" && getAll) {
      payments = await Payment.find().sort({ createdAt: -1 });
    } else {
      payments = await Payment.find({ userId }).sort({ createdAt: -1 });
    }
    
    return Response.json({ payments }, { status: 200 });
  } catch (error) {
    console.error("GET Payments Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}

// POST: Submit a payment proof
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
    
    const { id: userId } = decoded;
    const { plan, amount, transactionId, screenshotUrl } = await request.json();

    if (!plan || !amount || !transactionId || !screenshotUrl) {
      return Response.json({ message: "Missing required billing details" }, { status: 400 });
    }

    // FALLBACK PATH: Mock DB
    if (global.useMockDb) {
      const user = getMockUserById(userId);
      if (!user) {
        return Response.json({ message: "User account not found" }, { status: 404 });
      }

      // Check unique txn ID in mock database
      const existingPayments = getMockPayments();
      const duplicateTxn = existingPayments.some((p) => p.transactionId === transactionId);
      if (duplicateTxn) {
        return Response.json({ message: "Transaction ID already submitted" }, { status: 400 });
      }

      const newPayment = addMockPayment({
        userId,
        userEmail: user.email,
        userName: user.name,
        plan,
        amount,
        transactionId,
        screenshotUrl,
        status: "pending",
      });

      // Update mock user to "pending" verification state
      user.subscription = {
        plan,
        status: "pending",
        startDate: new Date(),
      };

      addMockNotification(
        userId,
        "Transaction Pending Audit",
        `Your receipt of ₹${amount} for ${plan} plan (Txn ID: ${transactionId}) has been logged. Admin will review within 24 hours.`
      );

      return Response.json({ message: "Payment proof registered successfully", payment: newPayment }, { status: 201 });
    }

    // STANDARD PATH: Mongoose DB
    const user = await User.findById(userId);
    if (!user) {
      return Response.json({ message: "User account not found" }, { status: 404 });
    }

    // Duplicate Check
    const duplicate = await Payment.findOne({ transactionId });
    if (duplicate) {
      return Response.json({ message: "Transaction ID has already been logged" }, { status: 400 });
    }

    const newPayment = await Payment.create({
      userId,
      userEmail: user.email,
      userName: user.name,
      plan,
      amount,
      transactionId,
      screenshotUrl,
      status: "pending",
    });

    // Update user subdoc to pending verification
    user.subscription = {
      plan,
      status: "pending",
      startDate: new Date(),
    };
    await user.save();

    // Create system notification
    await Notification.create({
      userId,
      title: "Transaction Pending Audit",
      message: `Your receipt of ₹${amount} for ${plan} plan (Txn ID: ${transactionId}) has been logged. Admin will review within 24 hours.`,
      read: false,
    });

    return Response.json({ message: "Payment proof registered successfully", payment: newPayment }, { status: 201 });
  } catch (error) {
    console.error("POST Payments Error:", error);
    return Response.json({ message: "Internal Server Error", error: error.message }, { status: 500 });
  }
}
