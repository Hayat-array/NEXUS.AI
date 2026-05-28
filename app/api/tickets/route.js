import dbConnect from "@/lib/db";
import Ticket from "@/models/Ticket";
import User from "@/models/User";
import { getMockTickets, addMockTicket, replyMockTicket, resolveMockTicket } from "@/lib/mockDb";
import jwt from "jsonwebtoken";

export async function GET(request) {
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
    const userRole = decoded.role;

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      const tickets = getMockTickets(userId, userRole);
      return Response.json({ tickets }, { status: 200 });
    }

    // STANDARD PATH: Mongoose DB
    let tickets;
    if (userRole === "admin") {
      tickets = await Ticket.find({}).sort({ updatedAt: -1 });
    } else {
      tickets = await Ticket.find({ userId }).sort({ updatedAt: -1 });
    }

    return Response.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("GET tickets error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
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
    const userRole = decoded.role;
    const body = await request.json();
    const { action } = body;

    // FALLBACK PATH: Resilient In-Memory Mock Database
    if (global.useMockDb) {
      if (action === "create") {
        const { title, description } = body;
        if (!title) {
          return Response.json({ message: "Ticket title is required" }, { status: 400 });
        }
        
        // Find user name
        const user = decoded.role === "admin" ? { name: "Dr. Aurora Cyber", email: "admin@ai.com" } : { name: "Alex Dev", email: "student@ai.com" };
        const ticket = addMockTicket(userId, user.name, user.email, title, description);
        
        return Response.json(
          { message: "Support ticket opened successfully! (Mock Sandbox)", ticket },
          { status: 201 }
        );
      }

      if (action === "reply") {
        const { ticketId, message } = body;
        if (!ticketId || !message) {
          return Response.json({ message: "Ticket ID and message content are required" }, { status: 400 });
        }

        const senderName = userRole === "admin" ? "Dr. Aurora Cyber" : "Alex Dev";
        const ticket = replyMockTicket(ticketId, userId, senderName, userRole, message);
        
        if (!ticket) {
          return Response.json({ message: "Ticket not found" }, { status: 404 });
        }

        return Response.json(
          { message: "Reply added successfully! (Mock Sandbox)", ticket },
          { status: 200 }
        );
      }

      if (action === "resolve") {
        const { ticketId } = body;
        if (!ticketId) {
          return Response.json({ message: "Ticket ID is required" }, { status: 400 });
        }

        const ticket = resolveMockTicket(ticketId);
        if (!ticket) {
          return Response.json({ message: "Ticket not found" }, { status: 404 });
        }

        return Response.json(
          { message: "Ticket resolved successfully! (Mock Sandbox)", ticket },
          { status: 200 }
        );
      }

      return Response.json({ message: "Invalid action" }, { status: 400 });
    }

    // STANDARD PATH: Mongoose DB
    if (action === "create") {
      const { title, description } = body;
      if (!title) {
        return Response.json({ message: "Ticket title/subject is required" }, { status: 400 });
      }

      const user = await User.findById(userId);
      if (!user) {
        return Response.json({ message: "User profile not found" }, { status: 404 });
      }

      const ticket = await Ticket.create({
        userId,
        userName: user.name,
        userEmail: user.email,
        title,
        description: description || "",
        status: "open",
        messages: [
          {
            sender: "student",
            senderName: user.name,
            message: description || `Ticket opened regarding: ${title}`,
          },
        ],
      });

      return Response.json(
        { message: "Support ticket opened successfully!", ticket },
        { status: 201 }
      );
    }

    if (action === "reply") {
      const { ticketId, message } = body;
      if (!ticketId || !message) {
        return Response.json({ message: "Ticket ID and message content are required" }, { status: 400 });
      }

      const ticket = await Ticket.findById(ticketId);
      if (!ticket) {
        return Response.json({ message: "Ticket not found" }, { status: 404 });
      }

      if (userRole !== "admin" && ticket.userId.toString() !== userId) {
        return Response.json(
          { message: "Access Denied: You do not have permission to view or reply to this ticket" },
          { status: 403 }
        );
      }

      const senderUser = await User.findById(userId);
      if (!senderUser) {
        return Response.json({ message: "Sender profile not found" }, { status: 404 });
      }

      const senderRole = userRole === "admin" ? "admin" : "student";
      ticket.messages.push({
        sender: senderRole,
        senderName: senderUser.name,
        message,
        timestamp: new Date(),
      });

      if (senderRole === "admin") {
        ticket.status = "in-progress";
      } else {
        ticket.status = "open";
      }

      await ticket.save();

      return Response.json(
        { message: "Reply added successfully!", ticket },
        { status: 200 }
      );
    }

    if (action === "resolve") {
      const { ticketId } = body;
      if (!ticketId) {
        return Response.json({ message: "Ticket ID is required" }, { status: 400 });
      }

      const ticket = await Ticket.findById(ticketId);
      if (!ticket) {
        return Response.json({ message: "Ticket not found" }, { status: 404 });
      }

      if (userRole !== "admin" && ticket.userId.toString() !== userId) {
        return Response.json(
          { message: "Access Denied: You cannot modify this ticket" },
          { status: 403 }
        );
      }

      ticket.status = "resolved";
      await ticket.save();

      return Response.json(
        { message: "Ticket resolved successfully!", ticket },
        { status: 200 }
      );
    }

    return Response.json({ message: "Invalid action specified" }, { status: 400 });
  } catch (error) {
    console.error("POST tickets error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
