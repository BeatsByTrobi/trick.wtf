import { ImageResponse } from "next/og";
import { lookupPublicProfile } from "@/lib/profiles";
import { ensureSeeded } from "@/lib/seed";
import { SITE_NAME } from "@/lib/site";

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
            backgroundColor: "#141415",
            color: "#ededed",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ display: "flex", fontSize: 48, fontWeight: 500 }}>{SITE_NAME}</div>
          <div style={{ display: "flex", fontSize: 22, color: "#85858b", marginTop: 12 }}>
            Short link pages
          </div>
        </div>
      ),
      size,
    );
  }

  const { profile, links } = lookup.data;
  const displayName = profile.display_name || profile.username;
  const bio = profile.bio || `All of ${displayName}'s links in one place.`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: "48px",
          backgroundColor: "#141415",
          color: "#ededed",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px",
            borderRadius: 24,
            backgroundColor: "#19191b",
            border: "1px solid rgba(237, 237, 237, 0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 9999,
                border: "1px solid rgba(237, 237, 237, 0.12)",
                backgroundColor: "#232325",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 34,
                fontWeight: 500,
                color: "#ededed",
              }}
            >
              {getInitials(displayName)}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 48, fontWeight: 500, letterSpacing: "-0.02em" }}>
                {displayName}
              </div>
              <div style={{ display: "flex", fontSize: 24, color: "#85858b", marginTop: 6 }}>
                {`@${profile.username}`}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 28,
              lineHeight: 1.45,
              color: "#a1a1a6",
              maxWidth: "88%",
            }}
          >
            {bio}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(237, 237, 237, 0.08)",
              paddingTop: 28,
              fontSize: 22,
              color: "#85858b",
            }}
          >
            <div style={{ display: "flex" }}>
              {`${links.length} ${links.length === 1 ? "link" : "links"}`}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#ededed" }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 9999,
                  backgroundColor: "#4cc38a",
                }}
              />
              <div style={{ display: "flex" }}>{`${SITE_NAME}/${profile.username}`}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
