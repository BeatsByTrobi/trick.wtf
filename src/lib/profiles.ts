import { sql } from "@/lib/db";
import { sanitizePlainText, sanitizeSingleLine } from "@/lib/sanitize";
import { DEFAULT_BACKGROUND, DEFAULT_THEME } from "@/lib/themes";
import type {
  LinkRecord,
  ProfileRecord,
  PublicProfileData,
  SocialLinkRecord,
  UserPlan,
  UserStatus,
} from "@/lib/types";
import { checkUsernameAvailability, normalizeUsername } from "@/lib/usernames";

export function isLinkCurrentlyVisible(link: LinkRecord, now: Date = new Date()): boolean {
  if (!link.enabled) {
    return false;
  }
  if (link.scheduled_start) {
    const start = new Date(link.scheduled_start);
    if (!Number.isNaN(start.getTime()) && now < start) {
      return false;
    }
  }
  if (link.scheduled_end) {
    const end = new Date(link.scheduled_end);
    if (!Number.isNaN(end.getTime()) && now > end) {
      return false;
    }
  }
  return true;
}

export type PublicProfileLookup =
  | { status: "found"; data: PublicProfileData }
  | { status: "disabled"; username: string; reason: string | null }
  | { status: "redirect"; targetUsername: string }
  | { status: "not_found" };

export async function lookupPublicProfile(rawUsername: string): Promise<PublicProfileLookup> {
  const normalized = normalizeUsername(rawUsername);
  if (!normalized) {
    return { status: "not_found" };
  }

  const rows = await sql<ProfileRecord & { plan: UserPlan; user_status: UserStatus }>(
    `SELECT p.*, u.plan, u.status AS user_status
     FROM profiles p
     INNER JOIN users u ON u.id = p.user_id
     WHERE LOWER(p.username) = $1
     LIMIT 1`,
    [normalized],
  );

  const row = rows[0];
  if (!row) {
    const redirectRows = await sql<{ username: string }>(
      `SELECT p.username
       FROM username_redirects r
       INNER JOIN profiles p ON p.id = r.profile_id
       WHERE LOWER(r.old_username) = $1 AND r.expires_at > NOW()
       LIMIT 1`,
      [normalized],
    );

    if (redirectRows[0]) {
      return { status: "redirect", targetUsername: redirectRows[0].username };
    }

    return { status: "not_found" };
  }

  if (!row.published || row.user_status !== "active") {
    return {
      status: "disabled",
      username: row.username,
      reason: row.disabled_reason,
    };
  }

  const [linkRows, socialRows] = await Promise.all([
    sql<LinkRecord>(
      `SELECT * FROM links
       WHERE profile_id = $1
       ORDER BY position ASC, created_at ASC`,
      [row.id],
    ),
    sql<SocialLinkRecord>(
      `SELECT * FROM social_links
       WHERE profile_id = $1
       ORDER BY position ASC`,
      [row.id],
    ),
  ]);

  const now = new Date();
  const visibleLinks = linkRows.filter((link) => isLinkCurrentlyVisible(link, now));

  const { plan, user_status: userStatus, ...profile } = row;
  return {
    status: "found",
    data: {
      profile,
      plan,
      userStatus,
      links: visibleLinks,
      socialLinks: socialRows,
    },
  };
}

export async function claimUsernameForUser(input: {
  userId: string;
  username: string;
  displayName?: string;
  bio?: string;
}): Promise<{ profile?: ProfileRecord; error?: string }> {
  const existingProfile = await sql<ProfileRecord>(
    "SELECT * FROM profiles WHERE user_id = $1 LIMIT 1",
    [input.userId],
  );
  if (existingProfile[0]) {
    return { error: "You have already claimed a username." };
  }

  const availability = await checkUsernameAvailability(input.username);
  if (!availability.available) {
    return { error: availability.reason ?? "This username is unavailable." };
  }

  const displayName = sanitizeSingleLine(input.displayName || availability.normalized, 50);
  const bio = sanitizePlainText(input.bio || "", 160);

  try {
    const inserted = await sql<ProfileRecord>(
      `INSERT INTO profiles (
        user_id,
        username,
        display_name,
        bio,
        avatar_alt,
        theme_json,
        font,
        button_style,
        background_json,
        published
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::jsonb, TRUE)
      RETURNING *`,
      [
        input.userId,
        availability.normalized,
        displayName,
        bio,
        `${displayName} avatar`,
        JSON.stringify(DEFAULT_THEME),
        "inter",
        "glass",
        JSON.stringify(DEFAULT_BACKGROUND),
      ],
    );

    return { profile: inserted[0] };
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === "23505") {
      return { error: "This username was just claimed. Try another one." };
    }
    throw error;
  }
}

export interface ShowcaseProfileSummary {
  username: string;
  display_name: string;
  bio: string;
  verified: boolean;
  plan: UserPlan;
  link_count: number;
  accent_color: string;
}

export async function listShowcaseProfiles(limit = 3): Promise<ShowcaseProfileSummary[]> {
  const rows = await sql<{
    username: string;
    display_name: string;
    bio: string;
    verified: boolean;
    plan: UserPlan;
    theme_json: { accentColor?: string } | null;
    link_count: string | number;
  }>(
    `SELECT
      p.username,
      p.display_name,
      p.bio,
      p.verified,
      u.plan,
      p.theme_json,
      COUNT(l.id) FILTER (WHERE l.enabled = TRUE) AS link_count
     FROM profiles p
     INNER JOIN users u ON u.id = p.user_id
     LEFT JOIN links l ON l.profile_id = p.id
     WHERE p.published = TRUE AND u.status = 'active'
     GROUP BY p.id, u.plan
     ORDER BY p.verified DESC, p.created_at ASC
     LIMIT $1`,
    [limit],
  );

  return rows.map((row) => ({
    username: row.username,
    display_name: row.display_name || row.username,
    bio: row.bio,
    verified: row.verified,
    plan: row.plan,
    link_count: Number(row.link_count) || 0,
    accent_color: row.theme_json?.accentColor || DEFAULT_THEME.accentColor,
  }));
}
