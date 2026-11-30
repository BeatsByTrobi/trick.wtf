import { CheckCircle2, Globe, Sparkles } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardActions } from "@/components/DashboardActions";
import { getCurrentSession } from "@/lib/auth";
import { getAppOrigin, SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.profile) {
    redirect("/onboarding");
  }

  const { user, profile } = session;
  const publicUrl = `${getAppOrigin()}/${profile.username}`;

  return (
    <div className="min-h-dvh bg-[#07080d] text-slate-100">
      <header className="border-b border-white/10 bg-[#0b0d14]/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-semibold text-white">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
              <span>{SITE_NAME}</span>
            </Link>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-slate-300">
              {user.plan}
            </span>
          </div>

          <DashboardActions username={profile.username} publicUrl={publicUrl} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-5 py-10">
        <section className="rounded-3xl border border-white/10 bg-[#0f111a] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Live and published
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                {profile.display_name || profile.username}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-sm text-purple-300">
                <Globe className="h-4 w-4" aria-hidden="true" />
                <Link href={`/${profile.username}`} className="hover:underline">
                  {SITE_NAME}/{profile.username}
                </Link>
              </p>
              <p className="mt-2 text-xs text-slate-400">Signed in as {user.email}</p>
            </div>

            <Link
              href={`/${profile.username}`}
              className="inline-flex items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 px-5 py-3 text-sm font-medium text-purple-100 transition hover:bg-purple-500/25"
            >
              Open /{profile.username}
            </Link>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              Completed (Steps 1–2)
            </p>
            <h2 className="mt-1.5 text-base font-semibold text-white">
              Account, Handle & SSR Profile
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Your handle is reserved case-insensitively, your public page renders on the server
              with Open Graph & Twitter card previews, and inactive/unknown handles are safeguarded.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <p className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-purple-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Next up (Step 3)
            </p>
            <h2 className="mt-1.5 text-base font-semibold text-white">
              Live Phone Preview & Link Editor
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Profile editing, avatar uploads, drag-to-reorder links, social icons, scheduled link
              windows, and 8+ appearance presets will plug right into this dashboard.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
