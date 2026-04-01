import { Bot } from "grammy";
import dotenv from "dotenv";

dotenv.config();

const token = process.env.BOT_TOKEN;

if (!token) {
  throw new Error("BOT_TOKEN is missing! Check your .env file.");
}

// Create the bot instance — this is the heart of everything
export const bot = new Bot(token);