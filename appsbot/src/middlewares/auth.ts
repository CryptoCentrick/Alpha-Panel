import { Context, NextFunction } from "grammy";

// List of Telegram user IDs that are subscribed
// We'll replace this with a real database lookup in Step 6
const SUBSCRIBED_USERS: number[] = [];

export async function authMiddleware(ctx: Context, next: NextFunction) {
  // Always allow the /start command through — no auth needed
  if (ctx.message?.text?.startsWith("/start")) {
    return next();
  }

  const userId = ctx.from?.id;

  if (!userId) {
    await ctx.reply("⚠️ Could not identify your account.");
    return;
  }

  if (!SUBSCRIBED_USERS.includes(userId)) {
    await ctx.reply(
      "🔒 This feature requires an active subscription.\n\n" +
      "Use /subscription to view available plans."
    );
    return;
  }

  // User is authenticated — continue to the actual handler
  return next();
}