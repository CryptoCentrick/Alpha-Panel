import { Queue, Worker, Job } from "bullmq";
import { getRedis } from "../redis";

// ─── Queue names ──────────────────────────────────────────
export const QUEUE_NAMES = {
  DUNE: "dune-queries",
  NOTIFICATIONS: "notifications",
} as const;

// ─── Job data types ───────────────────────────────────────
export interface DuneJobData {
  type: "wallet_pnl" | "cabal_finder";
  params: Record<string, string | number>;
  cacheKey: string;
}

export interface NotificationJobData {
  telegramId: number;
  message: string;
}

// ─── Create queues ────────────────────────────────────────
export function createDuneQueue(): Queue<DuneJobData> {
  return new Queue<DuneJobData>(QUEUE_NAMES.DUNE, {
    connection: getRedis(),
    defaultJobOptions: {
      attempts: 3,             // Retry up to 3 times on failure
      backoff: {
        type: "exponential",
        delay: 5000,           // Start with 5s delay, doubles each retry
      },
      removeOnComplete: 100,   // Keep last 100 completed jobs
      removeOnFail: 50,        // Keep last 50 failed jobs
    },
  });
}

export function createNotificationQueue(): Queue<NotificationJobData> {
  return new Queue<NotificationJobData>(QUEUE_NAMES.NOTIFICATIONS, {
    connection: getRedis(),
    defaultJobOptions: {
      attempts: 2,
      removeOnComplete: 50,
      removeOnFail: 20,
    },
  });
}