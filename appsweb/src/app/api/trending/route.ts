import { NextResponse } from "next/server";
import { getTrendingTokens } from "@/lib/api";

export async function GET() {
  const tokens = await getTrendingTokens();
  return NextResponse.json({ tokens });
}