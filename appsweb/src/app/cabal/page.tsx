"use client";

import { useState } from "react";
import { Search, Plus, X, Users, Trophy, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { formatUsd, chainColor, chainName } from "@/lib/format";

interface Trader {
    wallet_address: string;
    label: string;
    total_pnl_usd: number;
    win_rate: number;
    total_trades: number;
    tokens_traded: number;
    liquidity_usd: number;
    price_usd: string;
    chain: string;
    dex: string;
    url: string;
}

export default function CabalPage() {
    const [addresses, setAddresses] = useState<string[]>([""]);
    const [traders, setTraders] = useState<Trader[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    function updateAddress(index: number, value: string) {
        setAddresses((prev) => prev.map((a, i) => (i === index ? value : a)));
    }

    function addAddress() {
        if (addresses.length < 5) setAddresses((prev) => [...prev, ""]);
    }

    function removeAddress(index: number) {
        if (addresses.length === 1) return;
        setAddresses((prev) => prev.filter((_, i) => i !== index));
    }

    async function handleSearch() {
        const valid = addresses.filter((a) => a.trim().length > 0);
        if (valid.length === 0) return;
        setLoading(true);
        setSearched(true);
        setTraders([]);
        try {
            const res = await fetch(
                `/api/cabal?tokens=${encodeURIComponent(valid.join(","))}`
            );
            const data = await res.json();
            setTraders(data.traders ?? []);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-5xl px-6 py-10">

            {/* Header */}
            <div className="mb-8 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 ring-1 ring-yellow-500/20">
                    <Users className="h-5 w-5 text-yellow-400" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white">Cabal Finder</h1>
                    <p className="text-sm text-zinc-500">
                        Analyze trading activity across 1–5 token addresses
                    </p>
                </div>
            </div>

            {/* Inputs */}
            <div className="mb-6 space-y-2">
                {addresses.map((addr, i) => (
                    <div key={i} className="flex gap-2">
                        <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-zinc-600">
                                {i + 1}.
                            </span>
                            <input
                                type="text"
                                value={addr}
                                onChange={(e) => updateAddress(i, e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                placeholder={`Token ${i + 1} contract address or symbol...`}
                                className="w-full rounded-lg border border-white/10 bg-zinc-900 py-3 pl-8 pr-4 font-mono text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20"
                            />
                        </div>
                        {addresses.length > 1 && (
                            <button
                                onClick={() => removeAddress(i)}
                                className="rounded-lg border border-white/10 p-3 text-zinc-500 transition-colors hover:border-red-500/30 hover:text-red-400"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                ))}
                {addresses.length < 5 && (
                    <button
                        onClick={addAddress}
                        className="flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-yellow-400"
                    >
                        <Plus className="h-4 w-4" /> Add another token (max 5)
                    </button>
                )}
            </div>

            {/* Search button */}
            <button
                onClick={handleSearch}
                disabled={loading}
                className="mb-8 flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-500 px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 disabled:opacity-50"
            >
                {loading ? (
                    <Spinner className="h-4 w-4 border-black/20 border-t-black" />
                ) : (
                    <Search className="h-4 w-4" />
                )}
                Analyze Token Activity
            </button>

            {/* Loading */}
            {loading && (
                <div className="flex h-64 flex-col items-center justify-center gap-4">
                    <Spinner className="h-10 w-10" />
                    <p className="text-sm text-zinc-500">Fetching token trading data...</p>
                </div>
            )}

            {/* No results */}
            {searched && !loading && traders.length === 0 && (
                <div className="rounded-xl border border-white/8 bg-zinc-900/60 p-8 text-center">
                    <Users className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
                    <p className="text-zinc-400">No trading data found for these tokens.</p>
                    <p className="mt-1 text-sm text-zinc-600">
                        Check that the address is a valid Solana or EVM token contract.
                    </p>
                </div>
            )}

            {/* Results */}
            {!loading && traders.length > 0 && (
                <div className="space-y-3">

                    {/* Upgrade notice */}
                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
                        <p className="text-sm font-medium text-yellow-400">
                            💡 Showing pair-level activity
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                            Individual wallet-level cabal detection requires Dune Analytics
                            and will be upgraded in Step 6. Results below show the most active
                            trading pairs for your token.
                        </p>
                    </div>

                    <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                        {traders.length} active pairs found
                    </p>

                    {traders.map((trader, i) => (
                        <div
                            key={`${trader.wallet_address}-${i}`}
                            className="flex items-center gap-4 rounded-xl border border-white/8 bg-zinc-900/60 p-4 transition-colors hover:border-yellow-500/20"
                        >
                            {/* Rank */}
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
                                {i < 3 ? (
                                    <Trophy
                                        className={`h-4 w-4 ${i === 0
                                                ? "text-yellow-400"
                                                : i === 1
                                                    ? "text-zinc-300"
                                                    : "text-amber-600"
                                            }`}
                                    />
                                ) : (
                                    <span className="font-mono text-xs text-zinc-500">
                                        #{i + 1}
                                    </span>
                                )}
                            </div>

                            {/* Pair info */}
                            <div className="flex-1 min-w-0">
                                <p className="truncate text-sm font-semibold text-white">
                                    {trader.label}
                                </p>
                                <div className="mt-1 flex items-center gap-2">
                                    <Badge variant={chainColor(trader.chain)}>
                                        {chainName(trader.chain)}
                                    </Badge>
                                    <span className="text-[11px] text-zinc-600">{trader.dex}</span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="hidden sm:flex items-center gap-6 text-right">
                                <div>
                                    <p className="text-[11px] uppercase tracking-widest text-zinc-600">
                                        24h Volume
                                    </p>
                                    <p className="font-bold tabular-nums text-emerald-400">
                                        {formatUsd(trader.total_pnl_usd)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[11px] uppercase tracking-widest text-zinc-600">
                                        Txns 24h
                                    </p>
                                    <p className="font-bold tabular-nums text-white">
                                        {trader.total_trades}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[11px] uppercase tracking-widest text-zinc-600">
                                        Buy %
                                    </p>
                                    <p
                                        className={`font-bold tabular-nums ${trader.win_rate >= 0.5 ? "text-emerald-400" : "text-red-400"
                                            }`}
                                    >
                                        {(trader.win_rate * 100).toFixed(0)}%
                                    </p>
                                </div>
                            </div>

                            {/* DEX link */}
                            {trader.url && (
                                <a
                                    href={trader.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="shrink-0 rounded-lg border border-white/10 p-2 text-zinc-500 transition-colors hover:border-yellow-500/30 hover:text-yellow-400"
                                >
                                    <ExternalLink className="h-4 w-4" />
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}