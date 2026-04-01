"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface TokenIconProps {
  src?: string;
  symbol: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TokenIcon({ src, symbol, size = "md", className }: TokenIconProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error"
  );

  const sizes = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-9 w-9 text-xs",
    lg: "h-12 w-12 text-sm",
  };

  // Always render the fallback div — hide/show based on status
  const initials = (symbol ?? "??").slice(0, 2).toUpperCase();

  return (
    <div className={cn("relative shrink-0", sizes[size], className)}>
      {/* Fallback — always present, hidden when image loaded */}
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/30 to-violet-500/30 font-bold text-white transition-opacity",
          status === "loaded" ? "opacity-0" : "opacity-100"
        )}
      >
        {initials}
      </div>

      {/* Image — only attempt if src exists */}
      {src && (
        <img
          src={src}
          alt={symbol}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={cn(
            "absolute inset-0 h-full w-full rounded-full object-cover transition-opacity",
            status === "loaded" ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </div>
  );
}