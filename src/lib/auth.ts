import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import type { ProfileRecord, UserRecord } from "@/lib/types";

export const SESSION_COOKIE_NAME = "trick_session";
const SESSION_TTL_DAYS = 30;
const MAGIC_LINK_TTL_MINUTES = 15;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length <= 254 && EMAIL_PATTERN.test(normalized);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) {
    return false;
  }
  const expected = Buffer.from(keyHex, "hex");
  const actual = scryptSync(password, salt, 64);
  if (expected.length !== actual.length) {
    return false;
  }
  return timingSafeEqual(expected, actual);
}

export async function createSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await sql(
    "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
    [userId, tokenHash, expiresAt.toISOString()],
  );

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function deleteSessionByToken(token: string): Promise<void> {
  const tokenHash = hashToken(token);
  await sql("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
}

export interface SessionContext {
  user: UserRecord;
  profile: ProfileRecord | null;
}

export async function getSessionByToken(token: string): Promise<SessionContext | null> {
  const tokenHash = hashToken(token);
  const rows = await sql<UserRecord>(
    `SELECT u.id, u.email, u.role, u.plan, u.status, u.created_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );

  const user = rows[0];
  if (!user) {
    return null;
  }

  const profileRows = await sql<ProfileRecord>(
    "SELECT * FROM profiles WHERE user_id = $1 LIMIT 1",
    [user.id],
  );

  return {
    user,
    profile: profileRows[0] ?? null,
  };
}

export async function getCurrentSession(): Promise<SessionContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return getSessionByToken(token);
}

export async function createUserWithPassword(
  email: string,
  password: string,
): Promise<{ user?: UserRecord; error?: string }> {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (password.length > 128) {
    return { error: "Password is too long." };
  }

  const existing = await sql<{ id: string }>(
    "SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1",
    [normalized],
  );
  if (existing.length > 0) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = hashPassword(password);
  const inserted = await sql<UserRecord>(
    `INSERT INTO users (email, password_hash)
     VALUES ($1, $2)
     RETURNING id, email, role, plan, status, created_at`,
    [normalized, passwordHash],
  );

  return { user: inserted[0] };
}

export async function authenticateWithPassword(
  email: string,
  password: string,
): Promise<{ user?: UserRecord; error?: string }> {
  const normalized = normalizeEmail(email);
  const rows = await sql<UserRecord & { password_hash: string | null }>(
    `SELECT id, email, password_hash, role, plan, status, created_at
     FROM users
     WHERE LOWER(email) = $1
     LIMIT 1`,
    [normalized],
  );

  const record = rows[0];
  if (!record || !record.password_hash || !verifyPassword(password, record.password_hash)) {
    return { error: "Invalid email or password." };
  }

  if (record.status === "banned") {
    return { error: "This account has been banned." };
  }

  return {
    user: {
      id: record.id,
      email: record.email,
      role: record.role,
      plan: record.plan,
      status: record.status,
      created_at: record.created_at,
    },
  };
}

export async function createMagicLink(
  email: string,
): Promise<{ token?: string; expiresAt?: Date; error?: string }> {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    return { error: "Enter a valid email address." };
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + MAGIC_LINK_TTL_MINUTES * 60 * 1000);

  await sql(
    "INSERT INTO magic_link_tokens (email, token_hash, expires_at) VALUES ($1, $2, $3)",
    [normalized, tokenHash, expiresAt.toISOString()],
  );

  return { token, expiresAt };
}

export async function consumeMagicLink(
  token: string,
): Promise<{ user?: UserRecord; error?: string }> {
  const tokenHash = hashToken(token);
  const rows = await sql<{ id: string; email: string }>(
    `UPDATE magic_link_tokens
     SET used_at = NOW()
     WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
     RETURNING id, email`,
    [tokenHash],
  );

  const record = rows[0];
  if (!record) {
    return { error: "This magic link is invalid or has expired." };
  }

  const normalized = normalizeEmail(record.email);
  const existing = await sql<UserRecord>(
    "SELECT id, email, role, plan, status, created_at FROM users WHERE LOWER(email) = $1 LIMIT 1",
    [normalized],
  );

  if (existing[0]) {
    if (existing[0].status === "banned") {
      return { error: "This account has been banned." };
    }
    return { user: existing[0] };
  }

  const created = await sql<UserRecord>(
    `INSERT INTO users (email)
     VALUES ($1)
     RETURNING id, email, role, plan, status, created_at`,
    [normalized],
  );

  return { user: created[0] };
}
