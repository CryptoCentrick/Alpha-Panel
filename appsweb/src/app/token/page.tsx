"use client";

import { useState } from "react";
import { Search, BarChart2, ExternalLink, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { Spinner } from "@/components/ui/Spinner";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { formatUsd, formatPrice, formatChange, chainName, chainColor } from "@/lib/format";

interface TokenResult {
    chainId: string;
    dexId: string;
    pairAddress: string;
    baseToken: { address: string; name: string; symbol: string };
    quoteToken: { symbol: string };
    priceUsd: string;
    volume: { h24: number; h6: number; h1: number };
    priceChange: { h24?: number; h6?: number; h1?: number; m5?: number };
    liquidity: { usd: number };
    marketCap: number;
    fdv: number;
    txns: { h24: { buys: number; sells: number } };
    info?: { imageUrl?: string };
    url: string;
}

export default function TokenPage() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<TokenResult[]>([]);
    const [selected, setSelected] = useState<TokenResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    async function handleSearch() {
        if (!query.trim()) return;
        setLoading(true);
        setSearched(true);
        setSelected(null);
        try {
            const res = await fetch(`/api/token?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            // Sort by liquidity descending
            const sorted = (data.results ?? []).sort(
                (a: TokenResult, b: TokenResult) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0)
            );
            setResults(sorted);
            if (sorted.length > 0) setSelected(sorted[0]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-7xl px-6 py-10">

            {/* Header */}
            <div className="mb-8 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 ring-1 ring-violet-500/20">
                    <BarChart2 className="h-5 w-5 text-violet-400" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white">Token Insights</h1>
                    <p className="text-sm text-zinc-500">Search any token by name or contract address</p>
                </div>
            </div>

            {/* Search bar */}
            <div className="mb-8 flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        placeholder="Search token name, symbol, or paste contract address..."
                        className="w-full rounded-lg border border-white/10 bg-zinc-900 py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20"
                    />
                </div>
                <button
                    onClick={handleSearch}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
                >
                    {loading ? <Spinner className="h-4 w-4" /> : <Search className="h-4 w-4" />}
                    Search
                </button>
            </div>

            {/* Results */}
            {searched && !loading && results.length === 0 && (
                <div className="flex h-40 items-center justify-center text-zinc-500">
                    No tokens found for "{query}"
                </div>
            )}

            {results.length > 0 && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">

                    {/* Pair list */}
                    <div className="space-y-2 lg:col-span-1">
                        <p className="mb-3 text-[11px] uppercase tracking-widest text-zinc-500">
                            {results.length} pairs found
                        </p>
                        {results.slice(0, 12).map((r) => (
                            <button
                                key={r.pairAddress}
                                onClick={() => setSelected(r)}
                                className={`w-full rounded-lg border p-3 text-left transition-all ${selected?.pairAddress === r.pairAddress
                                        ? "border-violet-500/40 bg-violet-500/10"
                                        : "border-white/8 bg-zinc-900/60 hover:border-white/20"
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-white">
                                        {r.baseToken.symbol}/{r.quoteToken.symbol}
                                    </span>
                                    <Badge variant={chainColor(r.chainId)}>{chainName(r.chainId)}</Badge>
                                </div>
                                <p className="mt-1 text-xs text-zinc-500">{r.dexId}</p>
                                <p className="mt-1 font-mono text-sm text-white">{formatPrice(r.priceUsd)}</p>
                            </button>
                        ))}
                    </div>

                    {/* Detail panel */}
                    {selected && (
                        <div className="lg:col-span-3 space-y-4">

                            {/* Token header */}
                            <div className="flex items-center gap-4 rounded-xl border border-white/8 bg-zinc-900/60 p-5">
                                <TokenIcon
                                    src={selected.info?.imageUrl}
                                    symbol={selected.baseToken.symbol}
                                    size="lg"
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-xl font-bold text-white">{selected.baseToken.name}</h2>
                                        <Badge variant={chainColor(selected.chainId)}>{chainName(selected.chainId)}</Badge>
                                        <Badge variant="gray">{selected.dexId}</Badge>
                                    </div>
                                    <p className="font-mono text-sm text-zinc-500">{selected.baseToken.address}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold tabular-nums text-white">
                                        {formatPrice(selected.priceUsd)}
                                    </p>
                                    <div className={`flex items-center justify-end gap-1 text-sm font-semibold ${(selected.priceChange?.h24 ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"
                                        }`}>
                                        {(selected.priceChange?.h24 ?? 0) >= 0
                                            ? <ArrowUpRight className="h-4 w-4" />
                                            : <ArrowDownRight className="h-4 w-4" />
                                        }
                                        {formatChange(selected.priceChange?.h24 ?? 0)} 24h
                                    </div>
                                </div>
                            </div>

                            {/* Stats grid */}
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <StatCard label="Market Cap" value={formatUsd(selected.marketCap)} />
                                <StatCard label="FDV" value={formatUsd(selected.fdv)} />
                                <StatCard label="Liquidity" value={formatUsd(selected.liquidity?.usd)} />
                                <StatCard label="Volume 24h" value={formatUsd(selected.volume?.h24)} />
                            </div>

                            {/* Price changes */}
                            <div className="grid grid-cols-4 gap-3">
                                {[
                                    { label: "5m", value: selected.priceChange?.m5 },
                                    { label: "1h", value: selected.priceChange?.h1 },
                                    { label: "6h", value: selected.priceChange?.h6 },
                                    { label: "24h", value: selected.priceChange?.h24 },
                                ].map(({ label, value }) => (
                                    <StatCard
                                        key={label}
                                        label={`Change ${label}`}
                                        value={formatChange(value ?? 0)}
                                        positive={(value ?? 0) > 0}
                                        negative={(value ?? 0) < 0}
                                    />
                                ))}
                            </div>

                            {/* Txn activity */}
                            <div className="rounded-xl border border-white/8 bg-zinc-900/60 p-5">
                                <p className="mb-4 text-[11px] uppercase tracking-widest text-zinc-500">
                                    24h Transaction Activity
                                </p>
                                <div className="flex items-center gap-4">
                                    <div className="flex-1">
                                        <div className="mb-1 flex justify-between text-xs">
                                            <span className="text-emerald-400">Buys: {selected.txns?.h24?.buys ?? 0}</span>
                                            <span className="text-red-400">Sells: {selected.txns?.h24?.sells ?? 0}</span>
                                        </div>
                                        {(() => {
                                            const buys = selected.txns?.h24?.buys ?? 0;
                                            const sells = selected.txns?.h24?.sells ?? 0;
                                            const total = buys + sells || 1;
                                            const buyPct = (buys / total) * 100;
                                            return (
                                                <div className="h-2 overflow-hidden rounded-full bg-red-500/20">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500 transition-all"
                                                        style={{ width: `${buyPct}%` }}
                                                    />
                                                </div>
                                            );
                                        })()}
                                    </div>
                                    <a
                                        href={selected.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400 transition-colors hover:border-violet-500/30 hover:text-violet-400"
                                    >
                                        DexScreener <ExternalLink className="h-3 w-3" />
                                    </a>
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
