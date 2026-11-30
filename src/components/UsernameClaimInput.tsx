"use client";

import { ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface CheckState {
  status: "idle" | "checking" | "available" | "unavailable";
  message: string;
  normalized: string;
}

export function UsernameClaimInput({ hostLabel }: { hostLabel: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [state, setState] = useState<CheckState>({
    status: "idle",
    message: "",
    normalized: "",
  });

  useEffect(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      setState({ status: "idle", message: "", normalized: "" });
      return;
    }

    const controller = new AbortController();
    setState((prev) => ({ ...prev, status: "checking", message: "Checking availability..." }));

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/usernames/check?username=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        const data = (await res.json()) as {
          available?: boolean;
          normalized?: string;
          reason?: string;
          error?: string;
        };

        if (!res.ok) {
          setState({
            status: "unavailable",
            message: data.error || "Could not check username right now.",
            normalized: trimmed.toLowerCase(),
          });
          return;
        }

        if (data.available) {
          setState({
            status: "available",
            message: `${hostLabel}/${data.normalized} is available`,
            normalized: data.normalized ?? trimmed.toLowerCase(),
          });
        } else {
          setState({
            status: "unavailable",
            message: data.reason || "This username is unavailable.",
            normalized: data.normalized ?? trimmed.toLowerCase(),
          });
        }
      } catch (error: unknown) {
        if ((error as { name?: string })?.name === "AbortError") {
          return;
        }
        setState({
          status: "unavailable",
          message: "Unable to check availability.",
          normalized: trimmed.toLowerCase(),
        });
      }
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, hostLabel]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = state.normalized || value.trim().toLowerCase();
    if (!target) {
      router.push("/signup");
      return;
    }
    router.push(`/signup?username=${encodeURIComponent(target)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#0f111a]/90 p-2 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center pl-3">
          <span className="shrink-0 font-mono text-sm text-slate-400">{hostLabel}/</span>
          <input
            type="text"
            name="username"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="yourname"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-label="Choose your username"
            className="w-full min-w-0 bg-transparent py-2.5 pr-3 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={state.status === "unavailable" || state.status === "checking"}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Claim link
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2.5 flex min-h-[22px] items-center gap-1.5 px-1 text-xs" aria-live="polite">
        {state.status === "checking" && (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" aria-hidden="true" />
            <span className="text-slate-400">{state.message}</span>
          </>
        )}
        {state.status === "available" && (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span className="text-emerald-400">{state.message}</span>
          </>
        )}
        {state.status === "unavailable" && (
          <>
            <XCircle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            <span className="text-rose-400">{state.message}</span>
          </>
        )}
        {state.status === "idle" && (
          <span className="text-slate-500">
            3–30 chars · letters, numbers, dots, and underscores
          </span>
        )}
      </div>
    </form>
  );
}
