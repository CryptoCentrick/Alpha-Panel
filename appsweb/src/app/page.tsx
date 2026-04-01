import Link from "next/link";
import { Eye, TrendingUp, Wallet, Search, Zap } from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Cabal Finder",
    description: "Find the most profitable traders across any token. Expose the wallets winning consistently.",
  },
  {
    icon: Wallet,
    title: "Wallet PnL",
    description: "Deep profit & loss analysis for any wallet across Solana and 13+ EVM chains.",
  },
  {
    icon: TrendingUp,
    title: "Token Insights",
    description: "Real-time price, volume, holder distribution, and risk scoring for any token.",
  },
  {
    icon: Zap,
    title: "Discover",
    description: "Catch trending tokens before they go mainstream with live momentum indicators.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">

      {/* Hero */}
      <section className="flex flex-col items-center justify-center gap-6 px-6 py-32 text-center">
        <div className="flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-400">
          <Eye className="h-3.5 w-3.5" />
          On-Chain Intelligence Platform
        </div>

        <h1 className="max-w-3xl text-5xl font-bold leading-tight tracking-tight text-white">
          See the market before{" "}
          <span className="text-violet-400">everyone else does</span>
        </h1>

        <p className="max-w-xl text-lg text-zinc-400">
          Alpha Panel gives you the blockchain analytics tools used by
          professional traders — wallet tracking, cabal detection, token
          insights, and live trend discovery.
        </p>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            Get Started Free
          </Link>
          <Link
            href="/discover"
            className="rounded-lg border border-white/10 px-6 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:bg-white/5"
          >
            View Trending Tokens →
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="w-full max-w-7xl px-6 pb-32">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-white/10 bg-white/5 p-6 transition-colors hover:border-violet-500/40 hover:bg-violet-500/5"
            >
              <feature.icon className="mb-4 h-6 w-6 text-violet-400" />
              <h3 className="mb-2 font-semibold text-white">{feature.title}</h3>
              <p className="text-sm text-zinc-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}