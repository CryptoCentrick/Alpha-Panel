import { Context, NextFunction } from "grammy";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function authMiddleware(
  ctx: Context,
  next: NextFunction
): Promise<void> {
  // Always allow /start through
  if (ctx.message?.text?.startsWith("/start")) {
    return next();
  }

  const telegramId = ctx.from?.id;

  if (!telegramId) {
    await ctx.reply("⚠️ Could not identify your account.");
    return;
  }

  try {
    // Look up user and their subscription in Postgres
    const user = await prisma.user.findUnique({
      where: { telegramId: BigInt(telegramId) },
      include: { subscription: true },
    });

    // No user record at all
    if (!user) {
      await ctx.reply(
        "🔒 You need an account to use this feature.\n\n" +
        "Use /start to get started."
      );
      return;
    }

    const sub = user.subscription;
    const now = new Date();

    // Check if subscription exists and hasn't expired
    const isActive =
      sub &&
      sub.tier !== "FREE" &&
      (sub.expiresAt === null || sub.expiresAt > now);

    if (!isActive) {
      await ctx.reply(
        "🔒 This feature requires an active subscription.\n\n" +
        "Use /subscription to view plans."
      );
      return;
    }

    return next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    await ctx.reply("⚠️ Authentication error. Please try again.");
  }
}