import { ArrowUpRight, BadgeCheck, ShieldCheck, Sparkles, Zap } from "lucide-react";
import Link from "next/link";
import { UsernameClaimInput } from "@/components/UsernameClaimInput";
import { getCurrentSession } from "@/lib/auth";
import { listShowcaseProfiles } from "@/lib/profiles";
import { ensureSeeded } from "@/lib/seed";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();
  const [session, showcase] = await Promise.all([
    getCurrentSession(),
    listShowcaseProfiles(3),
  ]);

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#07080d] text-slate-100">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(800px circle at 50% -10%, rgba(168, 85, 247, 0.22), transparent 60%), radial-gradient(600px circle at 90% 80%, rgba(56, 189, 248, 0.12), transparent 55%)",
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/20 ring-1 ring-purple-400/40">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
          </span>
          <span>{SITE_NAME}</span>
        </Link>

        <nav className="flex items-center gap-2.5">
          {session ? (
            <>
              {session.profile && (
                <Link
                  href={`/${session.profile.username}`}
                  className="hidden rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 sm:inline-flex"
                >
                  @{session.profile.username}
                </Link>
              )}
              <Link
                href={session.profile ? "/dashboard" : "/onboarding"}
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-slate-200"
              >
                {session.profile ? "Dashboard" : "Claim username"}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-slate-200"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-5 pb-24 pt-12 sm:pt-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-purple-500/10 px-3.5 py-1 text-xs font-medium text-purple-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Instant server-rendered bio profiles
        </div>

        <h1 className="mt-6 max-w-3xl text-center text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          One sharp link for everything you make and share.
        </h1>

        <p className="mt-5 max-w-xl text-center text-base leading-relaxed text-slate-400 sm:text-lg">
          Claim your short custom handle in seconds. Mobile-first public profiles that load
          instantly with zero heavy client scripts and crisp social previews.
        </p>

        <div className="mt-9 flex w-full justify-center">
          <UsernameClaimInput hostLabel={SITE_NAME} />
        </div>

        <section className="mt-20 w-full">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-purple-400">
                Live examples
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
                Explore live profiles
              </h2>
            </div>
            <span className="text-xs text-slate-400">Click any card to open its SSR profile</span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {showcase.map((item) => (
              <Link
                key={item.username}
                href={`/${item.username}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0f111a]/80 p-5 transition duration-200 hover:-translate-y-1 hover:border-white/25"
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-25 blur-2xl transition group-hover:opacity-45"
                  style={{ backgroundColor: item.accent_color }}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-white">{item.display_name}</span>
                      {item.verified && (
                        <BadgeCheck
                          className="h-4 w-4"
                          style={{ color: item.accent_color }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      aria-hidden="true"
                    />
                  </div>

                  <p className="mt-0.5 font-mono text-xs text-slate-400">
                    {SITE_NAME}/{item.username}
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-300">
                    {item.bio}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
                  <span>
                    {item.link_count} {item.link_count === 1 ? "link" : "links"}
                  </span>
                  <span className="uppercase tracking-wider text-slate-500">{item.plan}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-20 grid w-full gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <Zap className="h-5 w-5 text-purple-400" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-white">Server-rendered speed</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Public profiles render directly on the server with clean HTML and CSS—no bloated JS
              bundle required to view your links.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <Sparkles className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-white">Rich link previews</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Automatic Open Graph images and Twitter card metadata make your URL stand out when
              shared on Discord, X, or iMessage.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-white">Built-in safeguards</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Case-insensitive handle uniqueness, reserved word protection, URL checks, and rate
              limiting from day one.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
