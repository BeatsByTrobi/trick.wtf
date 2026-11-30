"use client";

import { CheckCircle2, KeyRound, Loader2, Mail, Sparkles, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AuthFormProps {
  mode: "signup" | "login";
  initialUsername?: string;
  initialError?: string;
  hostLabel: string;
}

export function AuthForm({ mode, initialUsername = "", initialError = "", hostLabel }: AuthFormProps) {
  const router = useRouter();
  const [method, setMethod] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(initialUsername);
  const [displayName, setDisplayName] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<"idle" | "checking" | "available" | "unavailable">("idle");
  const [usernameMessage, setUsernameMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [magicMessage, setMagicMessage] = useState("");
  const [devMagicLink, setDevMagicLink] = useState("");

  useEffect(() => {
    if (mode !== "signup") {
      return;
    }
    const trimmed = username.trim();
    if (!trimmed) {
      setUsernameStatus("idle");
      setUsernameMessage("");
      return;
    }

    const controller = new AbortController();
    setUsernameStatus("checking");
    setUsernameMessage("Checking availability...");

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
          setUsernameStatus("available");
          setUsernameMessage(`${hostLabel}/${data.normalized} is available`);
        } else {
          setUsernameStatus("unavailable");
          setUsernameMessage(data.reason || "This username is unavailable.");
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === "AbortError") {
          return;
        }
        setUsernameStatus("unavailable");
        setUsernameMessage("Unable to check availability.");
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [mode, username, hostLabel]);

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? {
              email,
              password,
              username: username.trim() || undefined,
              displayName: displayName.trim() || undefined,
            }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        profile?: { username: string } | null;
      };

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      if (data.profile) {
        router.push("/dashboard");
      } else {
        const target = username.trim()
          ? `/onboarding?username=${encodeURIComponent(username.trim())}`
          : "/onboarding";
        router.push(target);
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  async function handleMagicSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMagicMessage("");
    setDevMagicLink("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          username: username.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        devMagicLink?: string;
      };

      if (!res.ok) {
        setError(data.error || "Could not send magic link.");
      } else {
        setMagicMessage(data.message || "Magic link sent.");
        if (data.devMagicLink) {
          setDevMagicLink(data.devMagicLink);
        }
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0f111a]/90 p-7 shadow-2xl backdrop-blur-xl sm:p-8">
      <div className="mb-6 text-center">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold text-white">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
          <span>{hostLabel}</span>
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
          {mode === "signup" ? "Claim your profile" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {mode === "signup"
            ? "Create your account and go live in seconds."
            : "Sign in with your password or a one-time magic link."}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => {
            setMethod("password");
            setError("");
          }}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
            method === "password"
              ? "bg-white text-slate-950 shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Password
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("magic");
            setError("");
          }}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
            method === "magic"
              ? "bg-white text-slate-950 shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          Magic link
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          {error}
        </div>
      )}

      {method === "password" ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="signup-username" className="block text-xs font-medium text-slate-300">
                Username
              </label>
              <div className="mt-1.5 flex items-center rounded-xl border border-white/15 bg-white/[0.03] px-3 focus-within:border-purple-400">
                <span className="font-mono text-xs text-slate-400">{hostLabel}/</span>
                <input
                  id="signup-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="yourname"
                  autoCapitalize="none"
                  autoComplete="username"
                  spellCheck={false}
                  required
                  className="w-full bg-transparent py-2.5 pl-0.5 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>
              {usernameMessage && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs">
                  {usernameStatus === "checking" && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" aria-hidden="true" />
                  )}
                  {usernameStatus === "available" && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  )}
                  {usernameStatus === "unavailable" && (
                    <XCircle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                  )}
                  <span
                    className={
                      usernameStatus === "available"
                        ? "text-emerald-400"
                        : usernameStatus === "unavailable"
                          ? "text-rose-400"
                          : "text-slate-400"
                    }
                  >
                    {usernameMessage}
                  </span>
                </p>
              )}
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label htmlFor="signup-display-name" className="block text-xs font-medium text-slate-300">
                Display name <span className="text-slate-500">(optional)</span>
              </label>
              <input
                id="signup-display-name"
                type="text"
                maxLength={50}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Nova Reyes"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              (mode === "signup" && (usernameStatus === "unavailable" || usernameStatus === "checking"))
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {mode === "signup" ? "Create account & claim link" : "Log in"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleMagicSubmit} className="space-y-4">
          <div>
            <label htmlFor="magic-email" className="block text-xs font-medium text-slate-300">
              Email address
            </label>
            <input
              id="magic-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            Send magic link
          </button>

          {magicMessage && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
              <p>{magicMessage}</p>
              {devMagicLink && (
                <a
                  href={devMagicLink}
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-white underline decoration-emerald-400 underline-offset-4 hover:text-emerald-200"
                >
                  Open local dev sign-in link
                </a>
              )}
            </div>
          )}
        </form>
      )}

      <p className="mt-6 text-center text-xs text-slate-400">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-purple-300 hover:text-purple-200">
              Log in
            </Link>
          </>
        ) : (
          <>
            New to {hostLabel}?{" "}
            <Link href="/signup" className="font-medium text-purple-300 hover:text-purple-200">
              Claim your link
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
