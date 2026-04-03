"use client";

import { BarChart2, Wallet, Search, Zap } from "lucide-react";
import Link from "next/link";

const tools = [
  {
    icon: Search,
    label: "Cabal Finder",
    desc: "Find top profitable traders for any token",
    href: "/cabal",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    ring: "ring-yellow-500/20",
  },
  {
    icon: Wallet,
    label: "Wallet PnL",
    desc: "Analyze profit & loss for any Solana wallet",
    href: "/pnl",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/20",
  },
  {
    icon: BarChart2,
    label: "Token Insights",
    desc: "Deep dive into any token's market data",
    href: "/token",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    ring: "ring-violet-500/20",
  },
  {
    icon: Zap,
    label: "Discover",
    desc: "Live trending tokens across all chains",
    href: "/discover",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    ring: "ring-cyan-500/20",
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Your Alpha Panel command center
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="flex items-center gap-4 rounded-xl border border-white/8 bg-zinc-900/60 p-5 transition-all hover:border-white/20 hover:bg-zinc-900"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${tool.bg} ring-1 ${tool.ring}`}
            >
              <tool.icon className={`h-5 w-5 ${tool.color}`} />
            </div>
            <div>
              <p className="font-semibold text-white">{tool.label}</p>
              <p className="mt-0.5 text-sm text-zinc-500">{tool.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}