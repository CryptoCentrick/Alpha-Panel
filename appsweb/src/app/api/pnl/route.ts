import { NextResponse } from "next/server";
import { getWalletTransactions, getWalletBalances } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet } from "@/lib/redis";

const DUNE_BASE = "https://api.dune.com/api/v1";
const REDIS_TTL = 60 * 5;
const DB_CACHE_MS = 60 * 60 * 1000;

async function fetchDunePnL(walletAddress: string): Promise<any | null> {
  const apiKey = process.env.DUNE_API_KEY;
  const queryId = process.env.DUNE_WALLET_PNL_QUERY_ID;

  if (!apiKey || !queryId || queryId === "0") {
    console.log("[PnL] Dune not configured — skipping");
    return null;
  }

  try {
    const execRes = await fetch(`${DUNE_BASE}/query/${queryId}/execute`, {
      method: "POST",
      headers: {
        "X-Dune-API-Key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query_parameters: { wallet_address: walletAddress },
      }),
    });

    if (!execRes.ok) {
      console.error("[PnL] Dune execute failed:", await execRes.text());
      return null;
    }

    const { execution_id } = await execRes.json();
    console.log("[PnL] Dune execution started:", execution_id);

    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 3000));

      const res = await fetch(
        `${DUNE_BASE}/execution/${execution_id}/results`,
        { headers: { "X-Dune-API-Key": apiKey } }
      );

      if (!res.ok) continue;
      const result = await res.json();
      console.log("[PnL] Dune state:", result.state);

      if (result.state === "QUERY_STATE_COMPLETED") {
        const row = result.result?.rows?.[0];
        if (!row) {
          console.log("[PnL] Dune returned no rows");
          return null;
        }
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

      if (result.state === "QUERY_STATE_FAILED") {
        console.error("[PnL] Dune query failed");
        return null;
      }
    }

    console.error("[PnL] Dune timed out");
    return null;
  } catch (err) {
    console.error("[PnL] Dune exception:", err);
    return null;
  }
}

export async function GET(request: Request) {
  try {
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

    // 1. Redis cache
    try {
      const redisCached = await cacheGet<object>(cacheKey);
      if (redisCached) {
        console.log("[PnL] Serving from Redis cache");
        return NextResponse.json({ ...redisCached, source: "cache" });
      }
    } catch (err) {
      console.warn("[PnL] Redis unavailable:", err);
    }

    // 2. Postgres cache
    try {
      const dbCached = await prisma.walletPnlCache.findUnique({
        where: { walletAddress: wallet },
      });
      if (dbCached && dbCached.expiresAt > new Date()) {
        console.log("[PnL] Serving from Postgres cache");
        await cacheSet(cacheKey, dbCached.data, REDIS_TTL).catch(() => {});
        return NextResponse.json({
          ...(dbCached.data as object),
          source: "db_cache",
        });
      }
    } catch (err) {
      console.warn("[PnL] Postgres unavailable:", err);
    }

    // 3. Fresh fetch
    console.log("[PnL] Fetching fresh data for:", wallet);

    const [dunePnl, transactions, balances] = await Promise.all([
      fetchDunePnL(wallet),
      getWalletTransactions(wallet, 100).catch(() => []),
      getWalletBalances(wallet).catch(() => null),
    ]);

    const swaps = transactions.filter((tx: any) => tx.type === "SWAP");

    const pnl = dunePnl
      ? {
          ...dunePnl,
          sol_balance: balances
            ? (balances.nativeBalance / 1_000_000_000).toFixed(4)
            : "0",
          token_count: balances?.tokens?.length ?? 0,
        }
      : swaps.length > 0
      ? {
          wallet_address:  wallet,
          total_trades:    swaps.length,
          total_buys:      null,
          total_sells:     null,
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

    console.log("[PnL] Result — dunePnl:", !!dunePnl, "swaps:", swaps.length);

    const responseData = { pnl, transactions: swaps };

    // 4. Cache results
    if (pnl) {
      const expiresAt = new Date(Date.now() + DB_CACHE_MS);
      try {
        await prisma.walletPnlCache.upsert({
          where: { walletAddress: wallet },
          update: { data: responseData as any, cachedAt: new Date(), expiresAt },
          create: {
            walletAddress: wallet,
            data: responseData as any,
            expiresAt,
          },
        });
      } catch (err) {
        console.warn("[PnL] Postgres cache write failed:", err);
      }

      try {
        await cacheSet(cacheKey, responseData, REDIS_TTL);
      } catch (err) {
        console.warn("[PnL] Redis cache write failed:", err);
      }
    }

    return NextResponse.json({ ...responseData, source: "fresh" });
  } catch (err) {
    console.error("[PnL] Unhandled error:", err);
    return NextResponse.json(
      { error: "Internal server error", detail: String(err) },
      { status: 500 }
    );
  }
}