import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { DashboardActions } from "@/components/DashboardActions";
import { ProfileCard } from "@/components/PublicProfileView";
import { getCurrentSession } from "@/lib/auth";
import { lookupPublicProfile } from "@/lib/profiles";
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
  const lookup = await lookupPublicProfile(profile.username);
  const publicData =
    lookup.status === "found"
      ? lookup.data
      : {
          profile,
          plan: user.plan,
          userStatus: user.status,
          links: [],
          socialLinks: [],
        };

  return (
    <div className="min-h-dvh bg-[#141415] text-[#ededed]">
      <header className="border-b border-[#ededed]/[0.08] bg-[#0f0f10]">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-medium leading-none text-[#ededed]"
            >
              <BrandMark className="h-4 w-4 text-[#ededed]" />
              <span>{SITE_NAME}</span>
            </Link>
            <span className="h-4 w-px bg-[#ededed]/[0.08]" aria-hidden="true" />
            <Link
              href={`/${profile.username}`}
              className="inline-flex items-center gap-2 font-mono text-xs text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  profile.published ? "bg-[#4cc38a]" : "bg-[#85858b]"
                }`}
              />
              <span>
                {SITE_NAME}/{profile.username}
              </span>
            </Link>
          </div>

          <DashboardActions username={profile.username} publicUrl={publicUrl} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-2 pb-6">
          <h1 className="text-3xl font-medium leading-9 text-[#ededed]">Overview</h1>
          <p className="text-sm text-[#85858b]">{user.email}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_384px]">
          <div className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-5">
                <p className="text-xs text-[#85858b]">Profile status</p>
                <p className="mt-3 flex items-center gap-2 text-2xl font-medium leading-none text-[#ededed]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      profile.published ? "bg-[#4cc38a]" : "bg-[#85858b]"
                    }`}
                  />
                  <span>{profile.published ? "Live" : "Hidden"}</span>
                </p>
              </div>

              <div className="rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-5">
                <p className="text-xs text-[#85858b]">Published links</p>
                <p className="mt-3 text-2xl font-medium leading-none tabular-nums text-[#ededed]">
                  {publicData.links.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-5">
                <p className="text-xs text-[#85858b]">Plan</p>
                <p className="mt-3 text-2xl font-medium leading-none text-[#ededed]">
                  {user.plan === "pro" ? "Pro" : "Free"}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#ededed]/[0.08] bg-[#19191b] p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-sm font-medium text-[#ededed]">Profile identity</h2>
                <Link
                  href={`/${profile.username}`}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
                >
                  <span>View live</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>

              <dl className="mt-4 divide-y divide-[#ededed]/[0.08] text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#85858b]">Public URL</dt>
                  <dd className="font-mono text-[#ededed]">
                    {SITE_NAME}/{profile.username}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#85858b]">Display name</dt>
                  <dd className="text-[#ededed]">{profile.display_name || profile.username}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#85858b]">Bio</dt>
                  <dd className="max-w-xs truncate text-right text-[#a1a1a6]">
                    {profile.bio || "Not set"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#85858b]">Button style</dt>
                  <dd className="capitalize text-[#ededed]">{profile.button_style}</dd>
                </div>
              </dl>
            </section>
          </div>

          <aside>
            <div className="rounded-2xl border border-[#ededed]/[0.08] bg-[#0f0f10] p-3">
              <ProfileCard data={publicData} compact />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
