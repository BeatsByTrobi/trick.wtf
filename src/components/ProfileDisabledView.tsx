import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function ProfileDisabledView({ username }: { username: string }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#07080d] px-4 py-16 text-center text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0f111a]/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">This profile is disabled</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
          <span className="font-mono text-slate-200">@{username}</span> is currently unavailable.
          The owner may have unpublished it or it may have been suspended.
        </p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
          >
            Back to {SITE_NAME}
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            Claim your own link
          </Link>
        </div>
      </div>
    </main>
  );
}
