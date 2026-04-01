"use client";

import { useEffect, useState } from "react";
import { ExternalLink, TrendingUp, Zap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { chainColor, chainName } from "@/lib/format";

interface TrendingToken {
  chainId: string;
  tokenAddress: string;
  description?: string;
  icon?: string;
  url?: string;
  links?: { url: string; type?: string; label?: string }[];
}

export default function DiscoverPage() {
  const [tokens, setTokens] = useState<TrendingToken[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/trending")
      .then((r) => r.json())
      .then((d) => setTokens(d.tokens ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">

      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 ring-1 ring-cyan-500/20">
          <Zap className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Discover</h1>
          <p className="text-sm text-zinc-500">Live trending tokens across all chains</p>
        </div>
        <div className="ml-auto flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-xs font-medium text-emerald-400">Live</span>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Spinner className="h-8 w-8" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tokens.map((token, i) => (
            <TokenCard key={`${token.tokenAddress}-${i}`} token={token} rank={i + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function TokenCard({ token, rank }: { token: TrendingToken; rank: number }) {
  const twitter = token.links?.find((l) => l.type === "twitter");
  const website = token.links?.find((l) => l.label === "Website");
  const short = `${token.tokenAddress.slice(0, 6)}...${token.tokenAddress.slice(-4)}`;

  return (
    <div className="group relative overflow-hidden rounded-xl border border-white/8 bg-zinc-900/60 p-4 transition-all duration-200 hover:border-cyan-500/30 hover:bg-zinc-900">

      {/* Rank */}
      <span className="absolute right-3 top-3 font-mono text-[11px] text-zinc-700">
        #{rank}
      </span>

      {/* Top row */}
      <div className="mb-3 flex items-center gap-3">
        <TokenIcon src={token.icon} symbol={token.tokenAddress.slice(0, 2)} size="md" />
        <div className="min-w-0">
          <Badge variant={chainColor(token.chainId)}>{chainName(token.chainId)}</Badge>
          <p className="mt-1 font-mono text-[11px] text-zinc-500">{short}</p>
        </div>
      </div>

      {/* Description */}
      {token.description && (
        <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-zinc-400">
          {token.description}
        </p>
      )}

      {/* Footer links */}
      <div className="flex items-center gap-2 border-t border-white/5 pt-3">
  {website && (
    <a
      href={website.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1 text-[11px] text-zinc-500 transition-colors hover:text-cyan-400"
    >
      <ExternalLink className="h-3 w-3" /> Website
    </a>
  )}

  {twitter && (
    <a
      href={twitter.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1 text-[11px] text-zinc-500 transition-colors hover:text-cyan-400"
    >
      <TrendingUp className="h-3 w-3" /> Twitter
    </a>
  )}

  {token.url && (
    <a
      href={token.url}
      target="_blank"
      rel="noopener noreferrer"
      className="ml-auto flex items-center gap-1 text-[11px] text-zinc-500 transition-colors hover:text-cyan-400"
    >
      DEX <ExternalLink className="h-3 w-3" />
    </a>
  )}
      </div>

      {/* Card container close */}
    </div>
  );
}