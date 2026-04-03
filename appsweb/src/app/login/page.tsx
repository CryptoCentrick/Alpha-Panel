"use client";

import { Eye } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-zinc-900/60 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 ring-1 ring-violet-500/20">
          <Eye className="h-6 w-6 text-violet-400" />
        </div>
        <h1 className="mb-2 text-xl font-bold text-white">Alpha Panel</h1>
        <p className="mb-6 text-sm text-zinc-500">
          Connect your Telegram account to access all features.
        </p>
        <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-zinc-400">
          Telegram Login Widget — Coming in Step 7
        </div>
      </div>
    </div>
  );
}