import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { isSameOriginRequest, rateLimitedResponse, rejectCrossOrigin } from "@/lib/http";
import { claimUsernameForUser } from "@/lib/profiles";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return rejectCrossOrigin();
  }

  const limit = checkRateLimit("username-claim", getClientIdentifier(request.headers), 10, 600_000);
  if (!limit.allowed) {
    return rateLimitedResponse(limit.retryAfterSeconds);
  }

  await ensureSeeded();

  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (session.user.status !== "active") {
    return NextResponse.json({ error: "Your account is not active." }, { status: 403 });
  }

  let body: { username?: unknown; displayName?: unknown; bio?: unknown };
  try {
    body = (await request.json()) as { username?: unknown; displayName?: unknown; bio?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username : "";
  const displayName = typeof body.displayName === "string" ? body.displayName : undefined;
  const bio = typeof body.bio === "string" ? body.bio : undefined;

  const result = await claimUsernameForUser({
    userId: session.user.id,
    username,
    displayName,
    bio,
  });

  if (result.error || !result.profile) {
    return NextResponse.json({ error: result.error ?? "Could not claim username." }, { status: 409 });
  }

  return NextResponse.json({ profile: result.profile }, { status: 201 });
}
