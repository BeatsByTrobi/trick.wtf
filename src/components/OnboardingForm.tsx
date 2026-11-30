"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";

export function OnboardingForm({
  initialUsername = "",
  hostLabel,
}: {
  initialUsername?: string;
  hostLabel: string;
}) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "available" | "unavailable">("idle");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const trimmed = username.trim();
    if (!trimmed) {
      setStatus("idle");
      setMessage("");
      return;
    }

    const controller = new AbortController();
    setStatus("checking");
    setMessage("Checking availability");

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
        };
        if (res.ok && data.available) {
          setStatus("available");
          setMessage(`${hostLabel}/${data.normalized} is available`);
        } else {
          setStatus("unavailable");
          setMessage((data.reason || "This handle is unavailable").replace(/\.$/, ""));
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === "AbortError") {
          return;
        }
        setStatus("unavailable");
        setMessage("Unable to check availability");
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [username, hostLabel]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/usernames/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          displayName: displayName.trim() || undefined,
          bio: bio.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError((data.error || "Could not claim this handle").replace(/\.$/, ""));
        setSubmitting(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error, please try again");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-5 rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-8"
    >
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-base font-medium leading-none text-[#ededed]"
        >
          <BrandMark className="h-4 w-4 text-[#ededed]" />
          <span>{hostLabel}</span>
        </Link>
        <h1 className="mt-6 text-2xl font-medium leading-8 text-[#ededed]">
          Claim your handle
        </h1>
        <p className="mt-1 text-sm leading-5 text-[#a1a1a6]">
          Your public profile goes live immediately at this address
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-[#e5484d]/30 bg-[#e5484d]/10 px-3 py-2 text-xs text-[#ededed]"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5484d]" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="onboarding-username" className="block text-xs font-normal text-[#a1a1a6]">
          Handle
        </label>
        <div className="mt-2 flex h-10 items-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 transition-colors duration-150 focus-within:border-[#ededed]/[0.24]">
          <span className="font-mono text-xs text-[#85858b]">{hostLabel}/</span>
          <input
            id="onboarding-username"
            type="text"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="username"
            autoCapitalize="none"
            spellCheck={false}
            className="h-full w-full bg-transparent pl-0.5 font-mono text-sm text-[#ededed] placeholder:text-[#85858b] focus:outline-none"
          />
        </div>
        {message && (
          <p className="mt-2 flex items-center gap-2 text-xs">
            {status === "checking" && (
              <Loader2 className="h-4 w-4 animate-spin text-[#85858b]" strokeWidth={1.5} aria-hidden="true" />
            )}
            {status === "available" && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4cc38a]" />
            )}
            {status === "unavailable" && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5484d]" />
            )}
            <span
              className={
                status === "available"
                  ? "font-mono text-[#ededed]"
                  : status === "unavailable"
                    ? "text-[#e5484d]"
                    : "text-[#85858b]"
              }
            >
              {message}
            </span>
          </p>
        )}
      </div>

      <div>
        <label htmlFor="onboarding-display-name" className="block text-xs font-normal text-[#a1a1a6]">
          Display name
        </label>
        <input
          id="onboarding-display-name"
          type="text"
          maxLength={50}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="Display name"
          className="mt-2 h-10 w-full rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-sm text-[#ededed] placeholder:text-[#85858b] transition-colors duration-150 focus:border-[#ededed]/[0.24] focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="onboarding-bio" className="font-normal text-[#a1a1a6]">
            Bio (optional)
          </label>
          <span className="font-mono tabular-nums text-[#85858b]">{bio.length}/160</span>
        </div>
        <textarea
          id="onboarding-bio"
          rows={3}
          maxLength={160}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="Short description"
          className="mt-2 w-full resize-none rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#85858b] transition-colors duration-150 focus:border-[#ededed]/[0.24] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || status !== "available"}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out-quint)] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />}
        <span>Publish profile</span>
      </button>
    </form>
  );
}
