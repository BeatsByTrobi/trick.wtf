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
    bio: "Electronic producer & visual director. Synth packs, live sets, and late-night mixes.",
    location: "Berlin, DE",
    pronouns: "she/her",
    verified: true,
    buttonStyle: "glass",
    theme: {
      ...DEFAULT_THEME,
      accentColor: "#a855f7",
      glowColor: "rgba(168, 85, 247, 0.3)",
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
      { title: "Midnight Frequencies EP — Stream Everywhere", url: "https://open.spotify.com", icon: "music" },
      { title: "Analog Drum & Synth Pack Vol. 4", url: "https://bandcamp.com", icon: "sparkles" },
      { title: "Boiler Session Live Visuals (4K)", url: "https://youtube.com", icon: "play" },
      { title: "Bookings & Press Kit", url: "https://trick.wtf", icon: "mail" },
    ],
  },
  {
    email: "kaizen@demo.trick.wtf",
    plan: "pro",
    username: "kaizen",
    displayName: "Kaizen Dev",
    bio: "Building open-source developer tools, shaders, and fast web apps.",
    location: "Tokyo, JP",
    pronouns: "he/him",
    verified: true,
    buttonStyle: "outline",
    theme: {
      ...DEFAULT_THEME,
      preset: "cobalt-signal",
      accentColor: "#38bdf8",
      glowColor: "rgba(56, 189, 248, 0.28)",
      cardBorderColor: "rgba(56, 189, 248, 0.22)",
    },
    background: {
      type: "gradient",
      value:
        "radial-gradient(circle at 80% 12%, rgba(56, 189, 248, 0.24), transparent 46%), radial-gradient(circle at 18% 82%, rgba(99, 102, 241, 0.2), transparent 48%), #050811",
    },
    socials: [
      { platform: "github", url: "https://github.com" },
      { platform: "x", url: "https://x.com" },
      { platform: "youtube", url: "https://youtube.com" },
      { platform: "discord", url: "https://discord.com" },
    ],
    links: [
      { title: "GitHub — Open Source Projects", url: "https://github.com", icon: "code" },
      { title: "Shader Playground & Notes", url: "https://github.com", icon: "terminal" },
      { title: "Weekly Systems Newsletter", url: "https://substack.com", icon: "book" },
    ],
  },
  {
    email: "vesper@demo.trick.wtf",
    plan: "free",
    username: "vesper",
    displayName: "Vesper",
    bio: "3D motion artist & streamer. Live Tue/Thu/Sun with Blender + Unreal builds.",
    location: "Amsterdam, NL",
    pronouns: "they/them",
    verified: false,
    buttonStyle: "rounded",
    theme: {
      ...DEFAULT_THEME,
      preset: "ember-noir",
      accentColor: "#f43f5e",
      glowColor: "rgba(244, 63, 94, 0.26)",
      cardBorderColor: "rgba(244, 63, 94, 0.2)",
    },
    background: {
      type: "gradient",
      value:
        "radial-gradient(circle at 25% 18%, rgba(244, 63, 94, 0.22), transparent 46%), radial-gradient(circle at 82% 80%, rgba(251, 146, 60, 0.14), transparent 46%), #0a060a",
    },
    socials: [
      { platform: "twitch", url: "https://twitch.tv" },
      { platform: "tiktok", url: "https://tiktok.com" },
      { platform: "instagram", url: "https://instagram.com" },
      { platform: "discord", url: "https://discord.com" },
    ],
    links: [
      { title: "Watch Live on Twitch", url: "https://twitch.tv", icon: "tv" },
      { title: "3D Scene Files & Assets", url: "https://gumroad.com", icon: "box" },
      { title: "Join the Community Discord", url: "https://discord.com", icon: "message" },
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
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'inter', $9, $10::jsonb, $11, TRUE)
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
