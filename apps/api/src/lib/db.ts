import mongoose from "mongoose";
import { getServerEnv } from "./env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __ariseMongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__ariseMongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.__ariseMongooseCache = cache;

/**
 * Connects to MongoDB using a process-wide cached Mongoose instance
 * so Next.js hot reloads do not leak socket connections.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    const { MONGODB_URI } = getServerEnv();
    mongoose.set("strictQuery", true);

    cache.promise = mongoose
      .connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .catch((error: unknown) => {
        cache.promise = null;
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

/**
 * Checks live MongoDB responsiveness without exposing connection credentials.
 */
export async function pingDatabase(): Promise<{ ok: true; latencyMs: number } | { ok: false }> {
  const startedAt = Date.now();
  try {
    const client = await connectToDatabase();
    const db = client.connection.db;
    if (!db) {
      return { ok: false };
    }
    await db.admin().command({ ping: 1 });
    return { ok: true, latencyMs: Date.now() - startedAt };
  } catch {
    return { ok: false };
  }
}
