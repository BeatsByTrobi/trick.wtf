import { sql } from "@/lib/db";

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;

export const STATIC_RESERVED_USERNAMES = new Set<string>([
  "admin",
  "administrator",
  "login",
  "logout",
  "signin",
  "signout",
  "signup",
  "register",
  "onboarding",
  "claim",
  "dashboard",
  "editor",
  "settings",
  "account",
  "accounts",
  "profile",
  "profiles",
  "api",
  "auth",
  "oauth",
  "callback",
  "verify",
  "support",
  "help",
  "docs",
  "about",
  "pricing",
  "pro",
  "billing",
  "terms",
  "privacy",
  "legal",
  "report",
  "mod",
  "moderator",
  "staff",
  "system",
  "root",
  "www",
  "mail",
  "ftp",
  "static",
  "assets",
  "public",
  "next",
  "_next",
  "favicon",
  "favicon.ico",
  "robots",
  "robots.txt",
  "sitemap",
  "sitemap.xml",
  "health",
  "status",
  "trick",
  "trick.wtf",
  "explore",
  "discover",
  "go",
  "u",
  "r",
]);

const OFFENSIVE_TERMS = [
  "nigger",
  "nigga",
  "faggot",
  "kike",
  "chink",
  "spic",
  "tranny",
  "retard",
  "hitler",
  "nazi",
  "pedophile",
  "rape",
  "rapist",
  "childporn",
];

const USERNAME_PATTERN = /^[a-zA-Z0-9]([a-zA-Z0-9._]*[a-zA-Z0-9])?$/;

export interface UsernameValidationResult {
  valid: boolean;
  normalized: string;
  reason?: string;
}

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function validateUsernameFormat(input: string): UsernameValidationResult {
  const trimmed = input.trim();
  const normalized = trimmed.toLowerCase();

  if (normalized.length < USERNAME_MIN_LENGTH) {
    return {
      valid: false,
      normalized,
      reason: `Username must be at least ${USERNAME_MIN_LENGTH} characters.`,
    };
  }

  if (normalized.length > USERNAME_MAX_LENGTH) {
    return {
      valid: false,
      normalized,
      reason: `Username must be at most ${USERNAME_MAX_LENGTH} characters.`,
    };
  }

  if (!USERNAME_PATTERN.test(trimmed)) {
    return {
      valid: false,
      normalized,
      reason:
        "Use only letters, numbers, underscores, and dots, with no leading or trailing punctuation.",
    };
  }

  if (trimmed.includes("..")) {
    return {
      valid: false,
      normalized,
      reason: "Username cannot contain consecutive dots.",
    };
  }

  if (STATIC_RESERVED_USERNAMES.has(normalized)) {
    return {
      valid: false,
      normalized,
      reason: "This username is reserved.",
    };
  }

  const collapsed = normalized.replace(/[._]/g, "");
  for (const term of OFFENSIVE_TERMS) {
    if (normalized.includes(term) || collapsed.includes(term)) {
      return {
        valid: false,
        normalized,
        reason: "This username is not allowed.",
      };
    }
  }

  return { valid: true, normalized };
}

export interface UsernameAvailabilityResult {
  available: boolean;
  normalized: string;
  reason?: string;
}

export async function checkUsernameAvailability(
  input: string,
  excludeProfileId?: string,
): Promise<UsernameAvailabilityResult> {
  const format = validateUsernameFormat(input);
  if (!format.valid) {
    return {
      available: false,
      normalized: format.normalized,
      reason: format.reason,
    };
  }

  const reservedRows = await sql<{ username: string }>(
    "SELECT username FROM reserved_usernames WHERE LOWER(username) = $1 LIMIT 1",
    [format.normalized],
  );
  if (reservedRows.length > 0) {
    return {
      available: false,
      normalized: format.normalized,
      reason: "This username is reserved.",
    };
  }

  const profileRows = excludeProfileId
    ? await sql<{ id: string }>(
        "SELECT id FROM profiles WHERE LOWER(username) = $1 AND id <> $2 LIMIT 1",
        [format.normalized, excludeProfileId],
      )
    : await sql<{ id: string }>(
        "SELECT id FROM profiles WHERE LOWER(username) = $1 LIMIT 1",
        [format.normalized],
      );

  if (profileRows.length > 0) {
    return {
      available: false,
      normalized: format.normalized,
      reason: "This username is already taken.",
    };
  }

  const redirectRows = await sql<{ id: string }>(
    "SELECT id FROM username_redirects WHERE LOWER(old_username) = $1 AND expires_at > NOW() LIMIT 1",
    [format.normalized],
  );

  if (redirectRows.length > 0) {
    return {
      available: false,
      normalized: format.normalized,
      reason: "This username is temporarily reserved for a redirect.",
    };
  }

  return {
    available: true,
    normalized: format.normalized,
  };
}
