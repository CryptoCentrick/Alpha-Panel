import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

let client: Redis | null = null;

function getClient(): Redis {
  if (!client) {
    client = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
    });
    client.on("error", (err) => {
      // Log but don't crash — cache miss is acceptable
      console.warn("Redis unavailable:", err.message);
    });
  }
  return client;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await getClient().get(`alphapanel:${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  try {
    await getClient().set(
      `alphapanel:${key}`,
      JSON.stringify(value),
      "EX",
      ttlSeconds
    );
  } catch {
    // Cache write failure is non-fatal
  }
}