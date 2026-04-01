import { NextResponse } from "next/server";
import { getWalletTransactions, getWalletBalances } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const wallet = searchParams.get("wallet");

  if (!wallet) {
    return NextResponse.json({ error: "Provide ?wallet=" }, { status: 400 });
  }

  // Basic Solana address validation
  if (wallet.length < 32 || wallet.length > 44) {
    return NextResponse.json(
      { error: "Invalid Solana wallet address" },
      { status: 400 }
    );
  }

  const [transactions, balances] = await Promise.all([
    getWalletTransactions(wallet, 100),
    getWalletBalances(wallet),
  ]);

  // Compute basic stats from Helius swap transactions
  const swaps = transactions.filter((tx) => tx.type === "SWAP");
  const totalSwaps = swaps.length;

  // Count unique tokens interacted with
  const tokenMints = new Set<string>();
  swaps.forEach((tx) => {
    tx.tokenTransfers?.forEach((t: any) => {
      if (t.mint) tokenMints.add(t.mint);
    });
  });

  // Build a synthetic pnl object from on-chain data we actually have
  const pnl =
    totalSwaps > 0
      ? {
          total_pnl_usd: 0, // Requires historical price data — upgrade with Dune later
          realized_pnl_usd: 0,
          unrealized_pnl_usd: 0,
          win_rate: 0,
          total_trades: totalSwaps,
          winning_trades: 0,
          losing_trades: 0,
          best_trade_usd: 0,
          worst_trade_usd: 0,
          tokens_traded: tokenMints.size,
          // Extra fields from Helius
          sol_balance: balances
            ? (balances.nativeBalance / 1_000_000_000).toFixed(4)
            : "0",
          token_count: balances?.tokens?.length ?? 0,
        }
      : null;

  return NextResponse.json({ pnl, transactions: swaps });
}