"use client";

import { useState } from "react";
import { Wallet, Search, Activity, Coins, ArrowLeftRight } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { shortenAddress } from "@/lib/format";

interface PnLData {
  pnl: {
    total_trades: number;
    tokens_traded: number;
    sol_balance: string;
    token_count: number;
    total_pnl_usd: number;
    win_rate: number;
    winning_trades: number;
    losing_trades: number;
    best_trade_usd: number;
    worst_trade_usd: number;
  } | null;
  transactions: {
    signature: string;
    type: string;
    timestamp: number;
    tokenTransfers: {
      mint: string;
      fromUserAccount: string;
      toUserAccount: string;
      tokenAmount: number;
    }[];
  }[];
}

export default function PnLPage() {
  const [wallet, setWallet] = useState("");
  const [data, setData] = useState<PnLData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function handleSearch() {
    const trimmed = wallet.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    setSearched(true);
    setData(null);
    try {
      const res = await fetch(`/api/pnl?wallet=${encodeURIComponent(trimmed)}`);
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setData(json);
      }
    } catch {
      setError("Failed to fetch wallet data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">

      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20">
          <Wallet className="h-5 w-5 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Wallet PnL</h1>
          <p className="text-sm text-zinc-500">
            On-chain swap activity for any Solana wallet
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-8 flex gap-2">
        <div className="relative flex-1">
          <Wallet className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Enter Solana wallet address..."
            className="w-full rounded-lg border border-white/10 bg-zinc-900 py-3 pl-10 pr-4 font-mono text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20"
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
        >
          {loading ? <Spinner className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          Analyze
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex h-64 flex-col items-center justify-center gap-4">
          <Spinner className="h-10 w-10" />
          <p className="text-sm text-zinc-500">Fetching on-chain swap history...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* No data */}
      {searched && !loading && !error && data && !data.pnl && (
        <div className="rounded-xl border border-white/8 bg-zinc-900/60 p-8 text-center">
          <Wallet className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
          <p className="text-zinc-400">No swap activity found for this wallet.</p>
          <p className="mt-1 text-sm text-zinc-600">
            This address may have no SWAP transactions on Solana, or the
            Helius API key may not be set in your .env.local file.
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && data?.pnl && (
        <div className="space-y-4">

          {/* Wallet header */}
          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-zinc-900/60 px-5 py-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                Wallet
              </p>
              <p className="truncate font-mono text-sm text-white">{wallet}</p>
            </div>
            <Badge variant="cyan">Solana</Badge>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              label="Total Swaps"
              value={data.pnl.total_trades.toString()}
              sub="on-chain swaps found"
            />
            <StatCard
              label="Tokens Traded"
              value={data.pnl.tokens_traded.toString()}
              sub="unique token mints"
            />
            <StatCard
              label="SOL Balance"
              value={`◎ ${data.pnl.sol_balance}`}
              sub="current balance"
            />
            <StatCard
              label="Tokens Held"
              value={data.pnl.token_count.toString()}
              sub="SPL tokens in wallet"
            />
          </div>

          {/* Upgrade notice */}
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
            <p className="text-sm font-medium text-yellow-400">
              💡 Full USD PnL Coming in Step 6
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Realized/unrealized PnL in USD requires historical price data via
              Dune Analytics. This will be wired up once the database layer is
              complete.
            </p>
          </div>

          {/* Transaction list */}
          {data.transactions.length > 0 && (
            <div className="rounded-xl border border-white/8 bg-zinc-900/60 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Activity className="h-4 w-4 text-zinc-500" />
                <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                  Recent Swap Transactions ({data.transactions.length})
                </p>
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {data.transactions.slice(0, 30).map((tx, i) => {
                  const firstTransfer = tx.tokenTransfers?.[0];
                  const date = tx.timestamp
                    ? new Date(tx.timestamp * 1000).toLocaleDateString()
                    : "—";
                  return (
                    <div
                      key={tx.signature ?? i}
                      className="flex items-center justify-between rounded-lg bg-white/3 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <div>
                          <p className="font-mono text-xs text-zinc-300">
                            {shortenAddress(tx.signature ?? "", 8)}
                          </p>
                          {firstTransfer && (
                            <p className="mt-0.5 font-mono text-[11px] text-zinc-600">
                              {shortenAddress(firstTransfer.mint, 4)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-zinc-600">{date}</span>
                        <Badge variant="cyan">SWAP</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}