import { getSeedPromise, setSeedPromise, sql } from "@/lib/db";
import { DEFAULT_BACKGROUND, DEFAULT_THEME } from "@/lib/themes";
import type { ButtonStyle, ProfileBackground, ProfileTheme, SocialPlatform, UserPlan } from "@/lib/types";

interface DemoSeedProfile {
  email: string;
  plan: UserPlan;
  username: string;
  displayName: string;
  bio: string;
  location: string;
  pronouns: string;
  verified: boolean;
  buttonStyle: ButtonStyle;
  theme: ProfileTheme;
  background: ProfileBackground;
  socials: Array<{ platform: SocialPlatform; url: string }>;
  links: Array<{ title: string; url: string; icon: string }>;
}

const DEMO_PROFILES: DemoSeedProfile[] = [
  {
    email: "nova@demo.trick.wtf",
    plan: "pro",
    username: "nova",
    displayName: "Nova Reyes",
    bio: "Electronic producer and visual director. Synth packs, live sets, and studio recordings.",
    location: "Berlin, DE",
    pronouns: "she/her",
    verified: true,
    buttonStyle: "glass",
    theme: {
      ...DEFAULT_THEME,
    },
    background: DEFAULT_BACKGROUND,
    socials: [
      { platform: "spotify", url: "https://open.spotify.com" },
      { platform: "instagram", url: "https://instagram.com" },
      { platform: "youtube", url: "https://youtube.com" },
      { platform: "discord", url: "https://discord.gg/trick" },
      { platform: "x", url: "https://x.com" },
    ],
    links: [
      { title: "Midnight Frequencies EP", url: "https://open.spotify.com", icon: "music" },
      { title: "Analog Drum Pack Vol. 4", url: "https://bandcamp.com", icon: "box" },
      { title: "Berlin Live Set (4K Recording)", url: "https://youtube.com", icon: "play" },
      { title: "Bookings and press kit", url: "https://trick.wtf", icon: "mail" },
    ],
  },
  {
    email: "kaizen@demo.trick.wtf",
    plan: "pro",
    username: "kaizen",
    displayName: "Kaizen Dev",
    bio: "Open-source developer tools, graphics shaders, and fast web software.",
    location: "Tokyo, JP",
    pronouns: "he/him",
    verified: true,
    buttonStyle: "outline",
    theme: {
      ...DEFAULT_THEME,
    },
    background: DEFAULT_BACKGROUND,
    socials: [
      { platform: "github", url: "https://github.com" },
      { platform: "x", url: "https://x.com" },
      { platform: "youtube", url: "https://youtube.com" },
      { platform: "discord", url: "https://discord.com" },
    ],
    links: [
      { title: "GitHub repositories", url: "https://github.com", icon: "code" },
      { title: "WebGPU shader notes", url: "https://github.com", icon: "terminal" },
      { title: "Systems engineering journal", url: "https://substack.com", icon: "book" },
    ],
  },
  {
    email: "vesper@demo.trick.wtf",
    plan: "free",
    username: "vesper",
    displayName: "Vesper",
    bio: "3D motion designer and broadcaster. Live sessions with Blender and Unreal Engine.",
    location: "Amsterdam, NL",
    pronouns: "they/them",
    verified: false,
    buttonStyle: "rounded",
    theme: {
      ...DEFAULT_THEME,
    },
    background: DEFAULT_BACKGROUND,
    socials: [
      { platform: "twitch", url: "https://twitch.tv" },
      { platform: "tiktok", url: "https://tiktok.com" },
      { platform: "instagram", url: "https://instagram.com" },
      { platform: "discord", url: "https://discord.com" },
    ],
    links: [
      { title: "Live stream schedule", url: "https://twitch.tv", icon: "tv" },
      { title: "Blender scene files", url: "https://gumroad.com", icon: "box" },
      { title: "Community Discord server", url: "https://discord.com", icon: "message" },
    ],
  },
];

async function runSeed(): Promise<void> {
  const existing = await sql<{ count: string | number }>("SELECT COUNT(*) AS count FROM profiles");
  if (Number(existing[0]?.count ?? 0) > 0) {
    return;
  }

  for (const item of DEMO_PROFILES) {
    const userRows = await sql<{ id: string }>(
      `INSERT INTO users (email, plan, status)
       VALUES ($1, $2, 'active')
       ON CONFLICT DO NOTHING
       RETURNING id`,
      [item.email, item.plan],
    );
    const userId = userRows[0]?.id;
    if (!userId) {
      continue;
    }

    const profileRows = await sql<{ id: string }>(
      `INSERT INTO profiles (
        user_id,
        username,
        display_name,
        bio,
        location,
        pronouns,
        avatar_alt,
        theme_json,
        font,
        button_style,
        background_json,
        verified,
        published
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'geist', $9, $10::jsonb, $11, TRUE)
      RETURNING id`,
      [
        userId,
        item.username,
        item.displayName,
        item.bio,
        item.location,
        item.pronouns,
        `${item.displayName} avatar`,
        JSON.stringify(item.theme),
        item.buttonStyle,
        JSON.stringify(item.background),
        item.verified,
      ],
    );
    const profileId = profileRows[0]?.id;
    if (!profileId) {
      continue;
    }

    for (let index = 0; index < item.socials.length; index += 1) {
      const social = item.socials[index];
      await sql(
        "INSERT INTO social_links (profile_id, platform, url, position) VALUES ($1, $2, $3, $4)",
        [profileId, social.platform, social.url, index],
      );
    }

    for (let index = 0; index < item.links.length; index += 1) {
      const link = item.links[index];
      await sql(
        "INSERT INTO links (profile_id, title, url, icon, position, enabled) VALUES ($1, $2, $3, $4, $5, TRUE)",
        [profileId, link.title, link.url, link.icon, index],
      );
    }
  }
}

export async function ensureSeeded(): Promise<void> {
  if (process.env.NODE_ENV === "test") {
    return;
  }
  let promise = getSeedPromise();
  if (!promise) {
    promise = runSeed().catch((error: unknown) => {
      setSeedPromise(undefined);
      throw error;
    });
    setSeedPromise(promise);
  }
  await promise;
}
