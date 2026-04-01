import { NextResponse } from "next/server";
import { getTokenByAddress, searchTokens } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address");
  const query = searchParams.get("q");
  const chain = searchParams.get("chain") ?? "solana";

  if (address) {
    const token = await getTokenByAddress(chain, address);
    if (!token) return NextResponse.json({ error: "Token not found" }, { status: 404 });
    return NextResponse.json({ token });
  }

  if (query) {
    const results = await searchTokens(query);
    return NextResponse.json({ results });
  }

  return NextResponse.json({ error: "Provide ?address= or ?q=" }, { status: 400 });
}