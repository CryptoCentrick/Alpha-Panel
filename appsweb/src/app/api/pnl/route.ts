import { NextResponse } from "next/server";
import { getWalletTransactions, getWalletBalances } from "@/lib/api";
import { PrismaClient } from "@prisma/client";
import { cacheGet, cacheSet } from "@/lib/redis";

const prisma = new PrismaClient();
const DUNE_BASE = "https://api.dune.com/api/v1";
const REDIS_TTL = 60 * 5;       // 5 minutes
const DB_CACHE_MS = 60 * 60 * 1000; // 1 hour

// ─── Call Dune and poll for results ──────────────────────
async function fetchDunePnL(walletAddress: string): Promise<any | null> {
  const apiKey = process.env.DUNE_API_KEY;
  const queryId = process.env.DUNE_WALLET_PNL_QUERY_ID;

  if (!apiKey || !queryId || queryId === "0") return null;

  try {
    // 1. Trigger execution
    const execRes = await fetch(
      `${DUNE_BASE}/query/${queryId}/execute`,
      {
        method: "POST",
        headers: {
          "X-Dune-API-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query_parameters: { wallet_address: walletAddress },
        }),
      }
    );

    if (!execRes.ok) return null;
    const { execution_id } = await execRes.json();

    // 2. Poll — max 20 attempts × 3s = 60s timeout
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 3000));

      const res = await fetch(
        `${DUNE_BASE}/execution/${execution_id}/results`,
        { headers: { "X-Dune-API-Key": apiKey } }
      );

      if (!res.ok) continue;
      const data = await res.json();

      if (data.state === "QUERY_STATE_COMPLETED") {
        const row = data.result?.rows?.[0];
        if (!row) return null;

        // Map Dune column names → our internal shape
        return {
          wallet_address:       row.trader_id,
          total_trades:         row.total_trades,
          total_buys:           row.total_buys,
          total_sells:          row.total_sells,
          total_pnl_usd:        row.total_pnl_usd,
          total_sold_usd:       row.total_sold_usd,
          total_bought_usd:     row.total_bought_usd,
          total_fees_usd:       row.total_fees_usd,
          best_trade_usd:       row.largest_trade_usd,
          worst_trade_usd:      row.smallest_trade_usd,
          avg_trade_usd:        row.avg_trade_usd,
          win_rate:             row.sell_ratio,
          first_trade_at:       row.first_trade_at,
          last_trade_at:        row.last_trade_at,
          unique_tokens_bought: row.unique_tokens_bought,
          unique_tokens_sold:   row.unique_tokens_sold,
        };
      }

      if (data.state === "QUERY_STATE_FAILED") return null;
    }

    return null;
  } catch {
    return null;
  }
}

// ─── Route handler ────────────────────────────────────────
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const wallet = searchParams.get("wallet");

  if (!wallet) {
    return NextResponse.json({ error: "Provide ?wallet=" }, { status: 400 });
  }

  if (wallet.length < 32 || wallet.length > 44) {
    return NextResponse.json(
      { error: "Invalid Solana wallet address" },
      { status: 400 }
    );
  }

  const cacheKey = `pnl:${wallet}`;

  // 1. Redis cache — fastest
  const redisCached = await cacheGet<object>(cacheKey);
  if (redisCached) {
    return NextResponse.json({ ...redisCached, source: "cache" });
  }

  // 2. Postgres cache — survives Redis restarts
  const dbCached = await prisma.walletPnlCache.findUnique({
    where: { walletAddress: wallet },
  });

  if (dbCached && dbCached.expiresAt > new Date()) {
    await cacheSet(cacheKey, dbCached.data, REDIS_TTL);
    return NextResponse.json({ ...(dbCached.data as object), source: "db_cache" });
  }

  // 3. Fetch fresh — Dune + Helius in parallel
  const [dunePnl, transactions, balances] = await Promise.all([
    fetchDunePnL(wallet),
    getWalletTransactions(wallet, 100),
    getWalletBalances(wallet),
  ]);

  const swaps = transactions.filter((tx) => tx.type === "SWAP");

  // Merge Dune USD data with Helius on-chain data
  const pnl = dunePnl
    ? {
        ...dunePnl,
        // Enrich with live Helius data
        sol_balance: balances
          ? (balances.nativeBalance / 1_000_000_000).toFixed(4)
          : "0",
        token_count: balances?.tokens?.length ?? 0,
      }
    : swaps.length > 0
    ? {
        // Helius-only fallback if Dune isn't configured
        wallet_address:  wallet,
        total_trades:    swaps.length,
        total_pnl_usd:   null,
        win_rate:        null,
        best_trade_usd:  null,
        worst_trade_usd: null,
        sol_balance: balances
          ? (balances.nativeBalance / 1_000_000_000).toFixed(4)
          : "0",
        token_count: balances?.tokens?.length ?? 0,
      }
    : null;

  const responseData = { pnl, transactions: swaps };

  // 4. Cache results
  if (pnl) {
    const expiresAt = new Date(Date.now() + DB_CACHE_MS);

    await prisma.walletPnlCache.upsert({
      where: { walletAddress: wallet },
      update: { data: responseData as any, cachedAt: new Date(), expiresAt },
      create: {
        walletAddress: wallet,
        data: responseData as any,
        expiresAt,
      },
    });

    await cacheSet(cacheKey, responseData, REDIS_TTL);
  }

  return NextResponse.json({ ...responseData, source: "fresh" });
}