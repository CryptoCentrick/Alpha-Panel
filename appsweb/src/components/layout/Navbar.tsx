"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Sun, Moon, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Cabal Finder", href: "/cabal" },
  { label: "Wallet PnL", href: "/pnl" },
  { label: "Token Insights", href: "/token" },
  { label: "Discover", href: "/discover" },
];

export default function Navbar() {
  const { theme, setTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-white">
          <Eye className="h-5 w-5 text-violet-400" />
          <span className="text-lg tracking-tight">Alpha Panel</span>
        </Link>

        {/* Nav Links */}
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm text-zinc-400 transition-colors hover:text-white"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-md p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Login button */}
          <Link
            href="/login"
            className="rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
          >
            Login
          </Link>
        </div>

      </div>
    </nav>
  );
}