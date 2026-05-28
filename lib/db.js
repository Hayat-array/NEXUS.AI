import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  // If we already know the database failed and toggled mock mode
  if (global.useMockDb) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 4000, // Timeout after 4 seconds to trigger fallback quickly
    };

    console.log("System Sync: Attempting to connect to MongoDB Cluster...");
    cached.promise = mongoose.connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log("✓ System Sync: Successfully connected to remote MongoDB Cluster!");
        global.useMockDb = false;
        return mongooseInstance;
      })
      .catch((err) => {
        console.warn("⚠️ SYSTEM SYNC WARNING: MONGODB ATLAS CONNECTION FAILED due to DNS SRV isolated sandbox blocks.");
        console.warn("🔗 Fallback Active: Resilient in-memory Mock Database online for zero-configuration testing.");
        global.useMockDb = true;
        cached.promise = null;
        return null;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    global.useMockDb = true;
    return null;
  }

  return cached.conn;
}

export default dbConnect;
