import { NextResponse } from "next/server";
import { consumeMagicLink, createSession, setSessionCookie } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request): Promise<NextResponse> {
  await ensureSeeded();

  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const desiredUsername = url.searchParams.get("username")?.trim() ?? "";

  if (!token) {
    return NextResponse.redirect(new URL("/login?error=missing_token", url.origin));
  }

  const result = await consumeMagicLink(token);
  if (result.error || !result.user) {
    return NextResponse.redirect(new URL("/login?error=invalid_magic_link", url.origin));
  }

  const session = await createSession(result.user.id);
  await setSessionCookie(session.token, session.expiresAt);

  const profiles = await sql<{ username: string }>(
    "SELECT username FROM profiles WHERE user_id = $1 LIMIT 1",
    [result.user.id],
  );

  if (profiles[0]) {
    return NextResponse.redirect(new URL("/dashboard", url.origin));
  }

  const onboardingUrl = new URL("/onboarding", url.origin);
  if (desiredUsername) {
    onboardingUrl.searchParams.set("username", desiredUsername);
  }
  return NextResponse.redirect(onboardingUrl);
}
