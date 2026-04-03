"use client";

import { useState } from "react";
import {
  Wallet,
  Search,
  Activity,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { shortenAddress } from "@/lib/format";

interface PnLResult {
  wallet_address: string;
  total_trades: number;
  total_buys: number;
  total_sells: number;
  total_pnl_usd: number | null;
  total_sold_usd: number | null;
  total_bought_usd: number | null;
  total_fees_usd: number | null;
  best_trade_usd: number | null;
  worst_trade_usd: number | null;
  avg_trade_usd: number | null;
  win_rate: number | null;
  first_trade_at: string | null;
  last_trade_at: string | null;
  unique_tokens_bought: number | null;
  unique_tokens_sold: number | null;
  sol_balance: string;
  token_count: number;
}

interface PnLData {
  pnl: PnLResult | null;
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
  source?: string;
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
      const res = await fetch(
        `/api/pnl?wallet=${encodeURIComponent(trimmed)}`
      );
      const json: PnLData = await res.json();
      if ((json as any).error) {
        setError((json as any).error);
      } else {
        setData(json);
      }
    } catch {
      setError("Failed to fetch wallet data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const pnl = data?.pnl ?? null;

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
            On-chain profit & loss for any Solana wallet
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
          {loading ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Analyze
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex h-64 flex-col items-center justify-center gap-4">
          <Spinner className="h-10 w-10" />
          <p className="text-sm text-zinc-500">
            Querying on-chain data — this may take up to 60 seconds...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* No data */}
      {searched && !loading && !error && data && !pnl && (
        <div className="rounded-xl border border-white/8 bg-zinc-900/60 p-8 text-center">
          <Wallet className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
          <p className="text-zinc-400">No swap activity found for this wallet.</p>
          <p className="mt-1 text-sm text-zinc-600">
            This address may have no SWAP transactions on Solana.
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && pnl && (
        <div className="space-y-4">

          {/* Wallet header */}
          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-zinc-900/60 px-5 py-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                Wallet
              </p>
              <p className="truncate font-mono text-sm text-white">{wallet}</p>
            </div>
            <div className="flex items-center gap-2">
              {data?.source && (
                <Badge variant="gray">{data.source}</Badge>
              )}
              <Badge variant="cyan">Solana</Badge>
            </div>
          </div>

          {/* Core stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              label="Total Trades"
              value={pnl.total_trades?.toString() ?? "—"}
              sub={`${pnl.total_buys ?? 0} buys · ${pnl.total_sells ?? 0} sells`}
            />
            <StatCard
              label="Net PnL"
              value={
                pnl.total_pnl_usd != null
                  ? `${pnl.total_pnl_usd >= 0 ? "+" : "-"}$${Math.abs(
                    pnl.total_pnl_usd
                  ).toLocaleString()}`
                  : "Pending"
              }
              sub="last 30 days"
              positive={pnl.total_pnl_usd != null && pnl.total_pnl_usd > 0}
              negative={pnl.total_pnl_usd != null && pnl.total_pnl_usd < 0}
            />
            <StatCard
              label="Win Rate"
              value={
                pnl.win_rate != null
                  ? `${(pnl.win_rate * 100).toFixed(1)}%`
                  : "—"
              }
              positive={pnl.win_rate != null && pnl.win_rate >= 0.5}
              negative={pnl.win_rate != null && pnl.win_rate < 0.5}
            />
            <StatCard
              label="SOL Balance"
              value={`◎ ${pnl.sol_balance ?? "0"}`}
              sub={`${pnl.token_count ?? 0} tokens held`}
            />
          </div>

          {/* Extended Dune stats */}
          {pnl.total_pnl_usd != null && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                label="Total Bought"
                value={`$${(pnl.total_bought_usd ?? 0).toLocaleString()}`}
              />
              <StatCard
                label="Total Sold"
                value={`$${(pnl.total_sold_usd ?? 0).toLocaleString()}`}
              />
              <StatCard
                label="Best Trade"
                value={`$${(pnl.best_trade_usd ?? 0).toLocaleString()}`}
                positive
              />
              <StatCard
                label="Fees Paid"
                value={`$${(pnl.total_fees_usd ?? 0).toLocaleString()}`}
                negative
              />
            </div>
          )}

          {/* Best / Worst */}
          {pnl.total_pnl_usd != null && (
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <TrendingUp className="h-8 w-8 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                    Best Trade
                  </p>
                  <p className="text-xl font-bold text-emerald-400">
                    +${(pnl.best_trade_usd ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                <TrendingDown className="h-8 w-8 shrink-0 text-red-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                    Smallest Trade
                  </p>
                  <p className="text-xl font-bold text-red-400">
                    ${(pnl.worst_trade_usd ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Activity window */}
          {pnl.first_trade_at && (
            <div className="rounded-xl border border-white/8 bg-zinc-900/60 px-5 py-4">
              <p className="mb-2 text-[11px] uppercase tracking-widest text-zinc-500">
                Activity Window
              </p>
              <div className="flex items-center gap-3 text-sm text-zinc-300">
                <span>
                  First trade:{" "}
                  <span className="text-white">
                    {new Date(pnl.first_trade_at).toLocaleDateString()}
                  </span>
                </span>
                <span className="text-zinc-600">→</span>
                <span>
                  Last trade:{" "}
                  <span className="text-white">
                    {pnl.last_trade_at
                      ? new Date(pnl.last_trade_at).toLocaleDateString()
                      : "—"}
                  </span>
                </span>
              </div>
            </div>
          )}

          {/* Transaction list */}
          {data && data.transactions.length > 0 && (
            <div className="rounded-xl border border-white/8 bg-zinc-900/60 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Activity className="h-4 w-4 text-zinc-500" />
                <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                  Recent Swaps ({data.transactions.length})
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
                        <span className="text-[11px] text-zinc-600">
                          {date}
                        </span>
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