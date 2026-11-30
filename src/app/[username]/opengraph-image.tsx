import { ImageResponse } from "next/og";
import { lookupPublicProfile } from "@/lib/profiles";
import { ensureSeeded } from "@/lib/seed";
import { SITE_NAME } from "@/lib/site";
import { resolveTheme } from "@/lib/themes";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  await ensureSeeded();
  const { username } = await params;
  const lookup = await lookupPublicProfile(username);

  if (lookup.status !== "found") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#07080d",
            color: "#f8fafc",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ fontSize: 48, fontWeight: 700 }}>{SITE_NAME}</div>
          <div style={{ fontSize: 24, color: "#94a3b8", marginTop: 12 }}>
            Claim your short link-in-bio profile
          </div>
        </div>
      ),
      size,
    );
  }

  const { profile, links } = lookup.data;
  const theme = resolveTheme(profile.theme_json);
  const displayName = profile.display_name || profile.username;
  const bio = profile.bio || `All of ${displayName}'s links in one place.`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#07080d",
          backgroundImage: `radial-gradient(circle at 20% 20%, ${theme.glowColor}, transparent 55%)`,
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: 9999,
              border: `3px solid ${theme.accentColor}`,
              backgroundColor: "#111320",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 700,
              color: "#f8fafc",
            }}
          >
            {getInitials(displayName)}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 54, fontWeight: 700, letterSpacing: "-0.02em" }}>
              {displayName}
            </div>
            <div style={{ display: "flex", fontSize: 26, color: theme.accentColor, marginTop: 4 }}>
              {`@${profile.username}`}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 30,
            lineHeight: 1.4,
            color: "#cbd5e1",
            maxWidth: "92%",
          }}
        >
          {bio}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 28,
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          <div style={{ display: "flex" }}>
            {`${links.length} ${links.length === 1 ? "link" : "links"} live`}
          </div>
          <div style={{ display: "flex", color: "#f8fafc", fontWeight: 600 }}>
            {`${SITE_NAME}/${profile.username}`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
