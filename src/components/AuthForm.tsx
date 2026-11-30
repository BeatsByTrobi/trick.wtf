"use client";

import { KeyRound, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";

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
    setUsernameMessage("Checking availability");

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
          setUsernameMessage((data.reason || "This handle is unavailable").replace(/\.$/, ""));
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === "AbortError") {
          return;
        }
        setUsernameStatus("unavailable");
        setUsernameMessage("Unable to check availability");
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
        setError((data.error || "Something went wrong").replace(/\.$/, ""));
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
      setError("Network error, please try again");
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
        setError((data.error || "Could not send sign-in link").replace(/\.$/, ""));
      } else {
        setMagicMessage((data.message || "Check your inbox for a one-time link").replace(/\.$/, ""));
        if (data.devMagicLink) {
          setDevMagicLink(data.devMagicLink);
        }
      }
    } catch {
      setError("Network error, please try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-8">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-base font-medium leading-none text-[#ededed]"
        >
          <BrandMark className="h-4 w-4 text-[#ededed]" />
          <span>{hostLabel}</span>
        </Link>
        <h1 className="mt-6 text-2xl font-medium leading-8 text-[#ededed]">
          {mode === "signup" ? "Create your account" : `Log in to ${hostLabel}`}
        </h1>
        <p className="mt-1 text-sm leading-5 text-[#a1a1a6]">
          {mode === "signup"
            ? "Reserve your handle and publish immediately"
            : "Sign in with a password or a one-time email link"}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-[#ededed]/[0.08] bg-[#141415] p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => {
            setMethod("password");
            setError("");
          }}
          className={`inline-flex h-8 items-center justify-center gap-2 rounded-lg transition-colors duration-150 ${
            method === "password"
              ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              : "text-[#85858b] hover:text-[#ededed]"
          }`}
        >
          <KeyRound className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Password</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("magic");
            setError("");
          }}
          className={`inline-flex h-8 items-center justify-center gap-2 rounded-lg transition-colors duration-150 ${
            method === "magic"
              ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              : "text-[#85858b] hover:text-[#ededed]"
          }`}
        >
          <Mail className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Email link</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-[#e5484d]/30 bg-[#e5484d]/10 px-3 py-2 text-xs text-[#ededed]"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5484d]" />
          <span>{error}</span>
        </div>
      )}

      {method === "password" ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="signup-username" className="block text-xs font-normal text-[#a1a1a6]">
                Handle
              </label>
              <div className="mt-2 flex h-10 items-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 transition-colors duration-150 focus-within:border-[#ededed]/[0.24]">
                <span className="font-mono text-xs text-[#85858b]">{hostLabel}/</span>
                <input
                  id="signup-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="username"
                  autoCapitalize="none"
                  autoComplete="username"
                  spellCheck={false}
                  required
                  className="h-full w-full bg-transparent pl-0.5 font-mono text-sm text-[#ededed] placeholder:text-[#85858b] focus:outline-none"
                />
              </div>
              {usernameMessage && (
                <p className="mt-2 flex items-center gap-2 text-xs">
                  {usernameStatus === "checking" && (
                    <Loader2 className="h-4 w-4 animate-spin text-[#85858b]" strokeWidth={1.5} aria-hidden="true" />
                  )}
                  {usernameStatus === "available" && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4cc38a]" />
                  )}
                  {usernameStatus === "unavailable" && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5484d]" />
                  )}
                  <span
                    className={
                      usernameStatus === "available"
                        ? "font-mono text-[#ededed]"
                        : usernameStatus === "unavailable"
                          ? "text-[#e5484d]"
                          : "text-[#85858b]"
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
              <label htmlFor="signup-display-name" className="block text-xs font-normal text-[#a1a1a6]">
                Display name (optional)
              </label>
              <input
                id="signup-display-name"
                type="text"
                maxLength={50}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Nova Reyes"
                className="mt-2 h-10 w-full rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-sm text-[#ededed] placeholder:text-[#85858b] transition-colors duration-150 focus:border-[#ededed]/[0.24] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-normal text-[#a1a1a6]">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@domain.com"
              className="mt-2 h-10 w-full rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-sm text-[#ededed] placeholder:text-[#85858b] transition-colors duration-150 focus:border-[#ededed]/[0.24] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-normal text-[#a1a1a6]">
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
              className="mt-2 h-10 w-full rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-sm text-[#ededed] placeholder:text-[#85858b] transition-colors duration-150 focus:border-[#ededed]/[0.24] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              (mode === "signup" && (usernameStatus === "unavailable" || usernameStatus === "checking"))
            }
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out-quint)] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />}
            <span>{mode === "signup" ? "Create account" : "Log in"}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleMagicSubmit} className="space-y-4">
          <div>
            <label htmlFor="magic-email" className="block text-xs font-normal text-[#a1a1a6]">
              Email
            </label>
            <input
              id="magic-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@domain.com"
              className="mt-2 h-10 w-full rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-sm text-[#ededed] placeholder:text-[#85858b] transition-colors duration-150 focus:border-[#ededed]/[0.24] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out-quint)] hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />}
            <span>Send sign-in link</span>
          </button>

          {magicMessage && (
            <div className="rounded-lg border border-[#ededed]/[0.08] bg-[#141415] p-4 text-xs text-[#a1a1a6]">
              <p className="flex items-center gap-2 text-[#ededed]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4cc38a]" />
                <span>{magicMessage}</span>
              </p>
              {devMagicLink && (
                <a
                  href={devMagicLink}
                  className="mt-3 inline-block font-mono text-xs text-[#ededed] underline decoration-[#ededed]/30 underline-offset-4 transition-colors duration-150 hover:decoration-[#ededed]"
                >
                  Open local dev sign-in link
                </a>
              )}
            </div>
          )}
        </form>
      )}

      <p className="mt-6 border-t border-[#ededed]/[0.08] pt-6 text-xs text-[#85858b]">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-[#ededed] transition-colors duration-150 hover:underline">
              Log in
            </Link>
          </>
        ) : (
          <>
            New to {hostLabel}?{" "}
            <Link href="/signup" className="text-[#ededed] transition-colors duration-150 hover:underline">
              Claim a handle
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
