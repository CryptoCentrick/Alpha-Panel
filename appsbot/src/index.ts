import { bot } from "./bot";
import { authMiddleware } from "./middlewares/auth";
import { registerStartHandler } from "./handlers/start";

// 1. Attach auth middleware — runs before every message
bot.use(authMiddleware);

// 2. Register command handlers
registerStartHandler(bot);

// 3. Graceful error handling — bot won't crash on errors
bot.catch((err) => {
  console.error("Bot error:", err);
});

// 4. Start the bot
bot.start({
  onStart: (info) => {
    console.log(`✅ ALPHA PANEL Bot is running as @${info.username}`);
  },
});