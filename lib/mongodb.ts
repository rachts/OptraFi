import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/optrafi";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections from growing exponentially
 * during API Route usage.
 */
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  // Prevent connecting during static build phase if skip configured (common in Vercel)
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    console.log("[BUILD DEBUG] Skipping MongoDB connection during build phase");
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    console.log("[BUILD DEBUG] Establishing new MongoDB connection");
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("[BUILD DEBUG] MongoDB Connected successfully");
      return mongoose;
    }).catch(err => {
      console.error("[BUILD DEBUG] MongoDB Connection Error:", err);
      cached.promise = null; // Reset promise on error
      throw err;
    });
  }
  
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  
  return cached.conn;
}

export default connectToDatabase;
