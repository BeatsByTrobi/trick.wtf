"use client";

import { Check, Copy, ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DashboardActions({
  username,
  publicUrl,
}: {
  username: string;
  publicUrl: string;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-xs font-normal text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors duration-150 hover:border-[#ededed]/[0.16]"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-[#4cc38a]" strokeWidth={1.5} aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 text-[#85858b]" strokeWidth={1.5} aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>

      <Link
        href={`/${username}`}
        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#ededed] px-3 text-xs font-medium text-[#141415] transition-colors duration-150 hover:bg-white"
      >
        <span>Open page</span>
        <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
      </Link>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-normal text-[#85858b] transition-colors duration-150 hover:text-[#ededed] disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        <span>Sign out</span>
      </button>
    </div>
  );
}
