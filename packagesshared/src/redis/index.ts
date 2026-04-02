import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

// Singleton Redis connection
let redisInstance: Redis | null = null;

export function getRedis(): Redis {
  if (!redisInstance) {
    redisInstance = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null, // Required by BullMQ
      enableReadyCheck: false,
      lazyConnect: true,
    });

    redisInstance.on("error", (err) => {
      console.error("Redis error:", err.message);
    });

    redisInstance.on("connect", () => {
      console.log("✅ Redis connected");
    });
  }

  return redisInstance;
}

// ─── Cache helpers ────────────────────────────────────────

// Store a value with TTL in seconds
export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  const redis = getRedis();
  await redis.set(
    `alphapanel:${key}`,
    JSON.stringify(value),
    "EX",
    ttlSeconds
  );
}

// Retrieve a cached value — returns null if missing or expired
export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  const raw = await redis.get(`alphapanel:${key}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

// Delete a cached value
export async function cacheDel(key: string): Promise<void> {
  const redis = getRedis();
  await redis.del(`alphapanel:${key}`);
}