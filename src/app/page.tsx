import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { ProfileCard } from "@/components/PublicProfileView";
import { UsernameClaimInput } from "@/components/UsernameClaimInput";
import { getCurrentSession } from "@/lib/auth";
import { listShowcaseProfiles, lookupPublicProfile } from "@/lib/profiles";
import { ensureSeeded } from "@/lib/seed";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();
  const [session, showcase, featuredLookup] = await Promise.all([
    getCurrentSession(),
    listShowcaseProfiles(3),
    lookupPublicProfile("nova"),
  ]);

  const featuredProfile = featuredLookup.status === "found" ? featuredLookup.data : null;

  return (
    <div className="min-h-dvh bg-[#141415] text-[#ededed]">
      <header className="border-b border-[#ededed]/[0.08]">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-medium leading-none text-[#ededed]"
          >
            <BrandMark className="h-4 w-4 text-[#ededed]" />
            <span>{SITE_NAME}</span>
          </Link>

          <nav className="flex items-center gap-6">
            {session ? (
              <>
                {session.profile && (
                  <Link
                    href={`/${session.profile.username}`}
                    className="hidden font-mono text-sm text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] sm:inline-block"
                  >
                    @{session.profile.username}
                  </Link>
                )}
                <Link
                  href={session.profile ? "/dashboard" : "/onboarding"}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-colors duration-150 hover:bg-white"
                >
                  {session.profile ? "Dashboard" : "Claim handle"}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-normal text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#141415] transition-colors duration-150 hover:bg-white"
                >
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-12 sm:px-8 lg:pt-20">
        <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h1 className="max-w-xl text-4xl font-medium leading-[1.06] tracking-[-0.025em] text-[#ededed] sm:text-5xl lg:text-[56px]">
              Short link pages that load like plain HTML
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-[#a1a1a6] sm:text-lg">
              Claim {SITE_NAME}/yourname in seconds. Every public profile renders on the server with
              dynamic social preview cards and zero client bloat.
            </p>

            <div className="mt-8">
              <UsernameClaimInput hostLabel={SITE_NAME} />
            </div>
          </div>

          <div className="lg:col-span-5">
            {featuredProfile && (
              <div className="rounded-2xl border border-[#ededed]/[0.08] bg-[#0f0f10] p-3">
                <ProfileCard data={featuredProfile} compact />
                <div className="mt-3 flex items-center justify-between px-2 text-xs text-[#85858b]">
                  <span>Live example rendered from Postgres</span>
                  <Link
                    href={`/${featuredProfile.profile.username}`}
                    className="inline-flex items-center gap-1 font-mono text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
                  >
                    <span>Open /{featuredProfile.profile.username}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="mt-20 border-t border-[#ededed]/[0.08] pt-12 sm:mt-24">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 className="text-xl font-medium leading-7 text-[#ededed]">Live profiles</h2>
            <p className="text-sm text-[#85858b]">
              Open any handle to inspect the server-rendered profile and Open Graph metadata
            </p>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b]">
            {showcase.map((item, index) => (
              <Link
                key={item.username}
                href={`/${item.username}`}
                className={`group flex flex-col justify-between gap-3 px-5 py-4 transition-colors duration-150 hover:bg-[#232325] sm:flex-row sm:items-center sm:gap-6 ${
                  index > 0 ? "border-t border-[#ededed]/[0.08]" : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
                  <div className="flex w-44 shrink-0 items-center gap-2 font-mono text-sm text-[#ededed]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4cc38a]" />
                    <span className="truncate">
                      {SITE_NAME}/{item.username}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-sm font-medium text-[#ededed]">{item.display_name}</span>
                    <span className="mx-2 text-[#85858b]">·</span>
                    <span className="text-sm text-[#a1a1a6]">{item.bio}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-6 sm:justify-end">
                  <span className="font-mono text-xs tabular-nums text-[#85858b]">
                    {item.link_count} {item.link_count === 1 ? "link" : "links"}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#85858b] transition-colors duration-150 group-hover:text-[#ededed]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-20 grid gap-8 border-t border-[#ededed]/[0.08] pt-12 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-medium text-[#ededed]">Server-rendered pages</h3>
            <p className="mt-2 text-sm leading-6 text-[#a1a1a6]">
              Public profiles ship as plain HTML and CSS with no client-side hydration needed to
              read bios or tap links.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-[#ededed]">Dynamic link previews</h3>
            <p className="mt-2 text-sm leading-6 text-[#a1a1a6]">
              Every profile generates its own Open Graph PNG and Twitter card metadata directly
              from live profile data.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-[#ededed]">Handle and URL rules</h3>
            <p className="mt-2 text-sm leading-6 text-[#a1a1a6]">
              Case-insensitive handle uniqueness, reserved word protection, URL scheme checks, and
              rate-limited endpoints are built in.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
