import dbConnect from "@/lib/db";
import { getMockTrendingModels, addMockTrendingModel } from "@/lib/mockDb";

export async function GET(request) {
  try {
    await dbConnect();
    
    // Serve from robust sandbox mock database
    const models = getMockTrendingModels();
    return Response.json({ models }, { status: 200 });
  } catch (error) {
    console.error("GET trending models error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { name, developer, type, description, capabilities, benchmark, gradient, releaseDate, trending } = body;
    
    if (!name || !developer || !type || !description) {
      return Response.json(
        { message: "Name, developer, type, and description are required fields" },
        { status: 400 }
      );
    }
    
    const newModel = addMockTrendingModel({
      name,
      developer,
      type,
      description,
      capabilities: capabilities || [],
      benchmark: benchmark || "SOTA 2026",
      gradient: gradient || "from-blue-600 via-indigo-500 to-cyan-400",
      releaseDate: releaseDate || "May 2026",
      trending: Number(trending) || 80,
    });
    
    return Response.json(
      { message: "Model added successfully!", model: newModel },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST trending models error:", error);
    return Response.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
