import mongoose from "mongoose";

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections from growing exponentially
 * during API Route usage.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCached: MongooseCache;
}

let cached = global.mongooseCached;

if (!cached) {
  cached = global.mongooseCached = { conn: null, promise: null };
}

async function dbConnect(): Promise<typeof mongoose> {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env.local"
    );
  }

  // If the cached connection exists but the underlying socket has disconnected
  // (readyState 0 = disconnected, 3 = disconnecting), reset so we reconnect.
  if (cached.conn) {
    const state = cached.conn.connection.readyState;
    if (state === 1) {
      // readyState 1 = connected — reuse the existing connection
      return cached.conn;
    }
    // Stale/dropped connection — reset the cache and reconnect
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    // Allow Mongoose to buffer commands while the connection is being
    // established. This prevents intermittent 500 errors when an API route
    // is hit before the initial connection completes.
    cached.promise = mongoose.connect(MONGODB_URI, {
      // Fail fast if MongoDB is not reachable – avoids hanging serverless requests
      serverSelectionTimeoutMS: 10_000,
      // Close idle sockets after 45 seconds to prevent stale connection buildup
      socketTimeoutMS: 45_000,
      // Limit the connection pool to avoid exhausting MongoDB Atlas free-tier connections
      maxPoolSize: 10,
    }).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    // On connection failure, reset the promise so the next request retries
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
