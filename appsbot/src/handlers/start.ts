import { Bot } from "grammy";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export function registerStartHandler(bot: Bot) {
  bot.command("start", async (ctx) => {
    const from = ctx.from;
    if (!from) return;

    // Upsert user in Postgres — creates on first visit, updates on return
    await prisma.user.upsert({
      where: { telegramId: BigInt(from.id) },
      update: {
        username: from.username,
        firstName: from.first_name,
        lastName: from.last_name,
      },
      create: {
        telegramId: BigInt(from.id),
        username: from.username,
        firstName: from.first_name,
        lastName: from.last_name ?? null,
        subscription: {
          create: { tier: "FREE" },
        },
      },
    });

    await ctx.reply(
      `👁 Welcome to *Alpha Panel*, ${from.first_name}!\n\n` +
      `Your on-chain intelligence platform is ready.\n\n` +
      `Here's what I can help you with:\n` +
      `🔍 /cabal — Find top profitable traders\n` +
      `💰 /pnl — Check wallet profit & loss\n` +
      `📊 /token — Analyze any token\n` +
      `🚀 /discover — Trending tokens right now\n` +
      `🔗 /referral — Get your referral link\n` +
      `⚙️ /subscription — Manage your plan\n\n` +
      `_More features coming soon._`,
      { parse_mode: "Markdown" }
    );
  });
}