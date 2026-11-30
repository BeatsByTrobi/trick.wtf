import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ProfileDisabledView } from "@/components/ProfileDisabledView";
import { PublicProfileView } from "@/components/PublicProfileView";
import { lookupPublicProfile } from "@/lib/profiles";
import { ensureSeeded } from "@/lib/seed";
import { getAppOrigin, SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ username: string }>;
}

function decodeUsernameParam(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await ensureSeeded();
  const { username: rawUsername } = await params;
  const username = decodeUsernameParam(rawUsername);
  const lookup = await lookupPublicProfile(username);

  if (lookup.status === "disabled") {
    return {
      title: "Profile unavailable",
      description: `This ${SITE_NAME} profile is currently disabled.`,
      robots: { index: false, follow: false },
    };
  }

  if (lookup.status !== "found") {
    return {
      title: "Profile not found",
      description: `No profile exists at @${username} on ${SITE_NAME}.`,
      robots: { index: false, follow: false },
    };
  }

  const { profile } = lookup.data;
  const displayName = profile.display_name || profile.username;
  const description =
    profile.bio || `Check out ${displayName}'s links on ${SITE_NAME}.`;
  const canonicalUrl = `${getAppOrigin()}/${profile.username}`;
  const ogImageUrl = `${canonicalUrl}/opengraph-image`;

  return {
    title: `${displayName} (@${profile.username})`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "profile",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${displayName} (@${profile.username})`,
      description,
      username: profile.username,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${displayName} (@${profile.username}) on ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${displayName} (@${profile.username})`,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  await ensureSeeded();
  const { username: rawUsername } = await params;
  const username = decodeUsernameParam(rawUsername);
  const lookup = await lookupPublicProfile(username);

  if (lookup.status === "redirect") {
    permanentRedirect(`/${lookup.targetUsername}`);
  }

  if (lookup.status === "disabled") {
    return <ProfileDisabledView username={lookup.username} />;
  }

  if (lookup.status === "not_found") {
    notFound();
  }

  return <PublicProfileView data={lookup.data} />;
}
