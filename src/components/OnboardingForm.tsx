"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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
    setMessage("Checking availability...");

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
          setMessage(data.reason || "This username is unavailable.");
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === "AbortError") {
          return;
        }
        setStatus("unavailable");
        setMessage("Unable to check availability.");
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
        setError(data.error || "Could not claim this username.");
        setSubmitting(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#0f111a]/90 p-7 shadow-2xl backdrop-blur-xl sm:p-8"
    >
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-purple-400">Step 1 of 1</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
          Choose your custom URL
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Your public profile goes live immediately as soon as you claim your handle.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="onboarding-username" className="block text-xs font-medium text-slate-300">
          Username
        </label>
        <div className="mt-1.5 flex items-center rounded-xl border border-white/15 bg-white/[0.03] px-3 focus-within:border-purple-400">
          <span className="font-mono text-xs text-slate-400">{hostLabel}/</span>
          <input
            id="onboarding-username"
            type="text"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="yourname"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full bg-transparent py-2.5 pl-0.5 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        {message && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs">
            {status === "checking" && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" aria-hidden="true" />
            )}
            {status === "available" && (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            )}
            {status === "unavailable" && (
              <XCircle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            )}
            <span
              className={
                status === "available"
                  ? "text-emerald-400"
                  : status === "unavailable"
                    ? "text-rose-400"
                    : "text-slate-400"
              }
            >
              {message}
            </span>
          </p>
        )}
      </div>

      <div>
        <label htmlFor="onboarding-display-name" className="block text-xs font-medium text-slate-300">
          Display name
        </label>
        <input
          id="onboarding-display-name"
          type="text"
          maxLength={50}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="How your name appears on your page"
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="onboarding-bio" className="font-medium text-slate-300">
            Short bio <span className="text-slate-500">(optional)</span>
          </label>
          <span className="font-mono text-slate-500">{bio.length}/160</span>
        </div>
        <textarea
          id="onboarding-bio"
          rows={3}
          maxLength={160}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="Designer, developer, music producer..."
          className="mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || status !== "available"}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Launch my profile
      </button>
    </form>
  );
}
