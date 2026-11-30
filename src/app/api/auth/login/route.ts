import { NextResponse } from "next/server";
import { authenticateWithPassword, createSession, setSessionCookie } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isSameOriginRequest, rateLimitedResponse, rejectCrossOrigin } from "@/lib/http";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";
import type { ProfileRecord } from "@/lib/types";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return rejectCrossOrigin();
  }

  const limit = checkRateLimit("auth-login", getClientIdentifier(request.headers), 15, 900_000);
  if (!limit.allowed) {
    return rateLimitedResponse(limit.retryAfterSeconds);
  }

  await ensureSeeded();

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";

  const auth = await authenticateWithPassword(email, password);
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error ?? "Invalid credentials." }, { status: 401 });
  }

  const session = await createSession(auth.user.id);
  await setSessionCookie(session.token, session.expiresAt);

  const profileRows = await sql<ProfileRecord>(
    "SELECT * FROM profiles WHERE user_id = $1 LIMIT 1",
    [auth.user.id],
  );

  return NextResponse.json({
    user: auth.user,
    profile: profileRows[0] ?? null,
  });
}
