import { Bot } from "grammy";

export function registerStartHandler(bot: Bot) {
  bot.command("start", async (ctx) => {
    const firstName = ctx.from?.first_name ?? "Trader";

    await ctx.reply(
      `👁 Welcome to *ALPHA PANEL*, ${firstName}!\n\n` +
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