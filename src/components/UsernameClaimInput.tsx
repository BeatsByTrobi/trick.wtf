"use client";

import { ArrowRight, Loader2 } from "lucide-react";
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
    setState((prev) => ({ ...prev, status: "checking", message: "Checking availability" }));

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
            message: (data.error || "Could not check username right now").replace(/\.$/, ""),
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
            message: (data.reason || "This handle is unavailable").replace(/\.$/, ""),
            normalized: data.normalized ?? trimmed.toLowerCase(),
          });
        }
      } catch (error: unknown) {
        if ((error as { name?: string })?.name === "AbortError") {
          return;
        }
        setState({
          status: "unavailable",
          message: "Unable to check availability",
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
    <form onSubmit={handleSubmit} className="w-full max-w-lg">
      <div className="flex flex-col gap-2 rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-2 transition-colors duration-150 focus-within:border-[#ededed]/[0.18] sm:flex-row sm:items-center">
        <div className="flex h-11 min-w-0 flex-1 items-center rounded-lg bg-[#232325] px-3">
          <span className="shrink-0 font-mono text-sm text-[#85858b]">{hostLabel}/</span>
          <input
            type="text"
            name="username"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-label="Choose your username"
            className="h-full w-full min-w-0 bg-transparent pl-0.5 font-mono text-sm text-[#ededed] placeholder:text-[#85858b] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={state.status === "unavailable" || state.status === "checking"}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#ededed] px-5 text-sm font-medium text-[#141415] transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out-quint)] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Claim link</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex h-5 items-center gap-2 px-1 text-xs" aria-live="polite">
        {state.status === "checking" && (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-[#85858b]" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[#85858b]">{state.message}</span>
          </>
        )}
        {state.status === "available" && (
          <>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4cc38a]" />
            <span className="font-mono text-[#ededed]">{state.message}</span>
          </>
        )}
        {state.status === "unavailable" && (
          <>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5484d]" />
            <span className="text-[#e5484d]">{state.message}</span>
          </>
        )}
        {state.status === "idle" && (
          <span className="text-[#85858b]">
            3–30 characters, letters, numbers, dots, and underscores
          </span>
        )}
      </div>
    </form>
  );
}
