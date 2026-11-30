export type UserPlan = "free" | "pro";
export type UserRole = "user" | "admin";
export type UserStatus = "active" | "suspended" | "banned";
export type ButtonStyle = "rounded" | "square" | "outline" | "glass";

export type SocialPlatform =
  | "instagram"
  | "x"
  | "tiktok"
  | "youtube"
  | "github"
  | "discord"
  | "spotify"
  | "email"
  | "twitch"
  | "linkedin"
  | "website";

export interface ProfileTheme {
  preset: string;
  mode: "dark" | "light";
  accentColor: string;
  textColor: string;
  mutedColor: string;
  cardColor: string;
  cardBorderColor: string;
  buttonBg: string;
  buttonText: string;
  glowColor: string;
  hideBranding?: boolean;
}

export interface ProfileBackground {
  type: "solid" | "gradient" | "image" | "video";
  value: string;
  overlayOpacity?: number;
}

export interface UserRecord {
  id: string;
  email: string;
  role: UserRole;
  plan: UserPlan;
  status: UserStatus;
  created_at: string;
}

export interface ProfileRecord {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  bio: string;
  location: string;
  pronouns: string;
  avatar_url: string | null;
  avatar_alt: string;
  banner_url: string | null;
  theme_json: Partial<ProfileTheme>;
  font: string;
  button_style: ButtonStyle;
  background_json: Partial<ProfileBackground>;
  verified: boolean;
  published: boolean;
  disabled_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface LinkRecord {
  id: string;
  profile_id: string;
  title: string;
  url: string;
  icon: string | null;
  position: number;
  enabled: boolean;
  scheduled_start: string | null;
  scheduled_end: string | null;
  created_at: string;
}

export interface SocialLinkRecord {
  id: string;
  profile_id: string;
  platform: SocialPlatform;
  url: string;
  position: number;
}

export interface PublicProfileData {
  profile: ProfileRecord;
  plan: UserPlan;
  userStatus: UserStatus;
  links: LinkRecord[];
  socialLinks: SocialLinkRecord[];
}
