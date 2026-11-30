import { NextResponse } from "next/server";
import { createSession, createUserWithPassword, setSessionCookie } from "@/lib/auth";
import { isSameOriginRequest, rateLimitedResponse, rejectCrossOrigin } from "@/lib/http";
import { claimUsernameForUser } from "@/lib/profiles";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";
import { checkUsernameAvailability } from "@/lib/usernames";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return rejectCrossOrigin();
  }

  const limit = checkRateLimit("auth-signup", getClientIdentifier(request.headers), 10, 900_000);
  if (!limit.allowed) {
    return rateLimitedResponse(limit.retryAfterSeconds);
  }

  await ensureSeeded();

  let body: { email?: unknown; password?: unknown; username?: unknown; displayName?: unknown };
  try {
    body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
      username?: unknown;
      displayName?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";
  const rawUsername = typeof body.username === "string" ? body.username.trim() : "";
  const displayName = typeof body.displayName === "string" ? body.displayName : undefined;

  if (rawUsername !== "") {
    const availability = await checkUsernameAvailability(rawUsername);
    if (!availability.available) {
      return NextResponse.json(
        { error: availability.reason ?? "This username is unavailable." },
        { status: 409 },
      );
    }
  }

  const created = await createUserWithPassword(email, password);
  if (created.error || !created.user) {
    return NextResponse.json({ error: created.error ?? "Unable to create account." }, { status: 400 });
  }

  let profile = null;
  if (rawUsername !== "") {
    const claimed = await claimUsernameForUser({
      userId: created.user.id,
      username: rawUsername,
      displayName,
    });
    if (claimed.profile) {
      profile = claimed.profile;
    }
  }

  const session = await createSession(created.user.id);
  await setSessionCookie(session.token, session.expiresAt);

  return NextResponse.json({ user: created.user, profile }, { status: 201 });
}
