import { NextResponse } from "next/server";
import { getTokenByAddress, searchTokens } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokens = searchParams.get("tokens");

  if (!tokens) {
    return NextResponse.json({ error: "Provide ?tokens=" }, { status: 400 });
  }

  const addresses = tokens
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  if (addresses.length === 0 || addresses.length > 5) {
    return NextResponse.json(
      { error: "Provide 1–5 token addresses" },
      { status: 400 }
    );
  }

  // Fetch token data for each address in parallel
  const results = await Promise.all(
    addresses.map(async (address) => {
      // Try direct address lookup first
      const byAddress = await getTokenByAddress("solana", address);
      if (byAddress) return byAddress;
      // Fall back to search
      const searched = await searchTokens(address);
      return searched[0] ?? null;
    })
  );

  const found = results.filter(Boolean);

  if (found.length === 0) {
    return NextResponse.json({ traders: [], pairs: [] });
  }

  // Build top "traders" from pair activity data we actually have
  // Each pair's buy/sell count and volume acts as a proxy for trader activity
  const traders = found.flatMap((pair: any) => {
    if (!pair) return [];
    const buys = pair.txns?.h24?.buys ?? 0;
    const sells = pair.txns?.h24?.sells ?? 0;
    const total = buys + sells;
    if (total === 0) return [];

    // Synthetic trader entry from pair activity
    return [
      {
        wallet_address: pair.pairAddress,
        label: `${pair.baseToken?.symbol ?? "?"}/${pair.quoteToken?.symbol ?? "?"} on ${pair.dexId}`,
        total_pnl_usd: pair.volume?.h24 ?? 0,
        win_rate: buys / (total || 1),
        total_trades: total,
        tokens_traded: 1,
        liquidity_usd: pair.liquidity?.usd ?? 0,
        price_usd: pair.priceUsd ?? "0",
        chain: pair.chainId,
        dex: pair.dexId,
        url: pair.url,
      },
    ];
  });

  // Sort by 24h volume descending
  traders.sort((a, b) => b.total_pnl_usd - a.total_pnl_usd);

  return NextResponse.json({ traders, pairs: found });
}