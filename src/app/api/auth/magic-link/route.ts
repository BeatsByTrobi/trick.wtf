import { NextResponse } from "next/server";
import { createMagicLink } from "@/lib/auth";
import { isSameOriginRequest, rateLimitedResponse, rejectCrossOrigin } from "@/lib/http";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";
import { getAppOrigin } from "@/lib/site";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return rejectCrossOrigin();
  }

  const limit = checkRateLimit("auth-magic-link", getClientIdentifier(request.headers), 6, 900_000);
  if (!limit.allowed) {
    return rateLimitedResponse(limit.retryAfterSeconds);
  }

  await ensureSeeded();

  let body: { email?: unknown; username?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; username?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const username = typeof body.username === "string" ? body.username.trim() : "";

  const created = await createMagicLink(email);
  if (created.error || !created.token) {
    return NextResponse.json({ error: created.error ?? "Invalid email address." }, { status: 400 });
  }

  const requestOrigin = request.headers.get("origin") || getAppOrigin();
  const verifyUrl = new URL("/api/auth/magic-link/verify", requestOrigin);
  verifyUrl.searchParams.set("token", created.token);
  if (username) {
    verifyUrl.searchParams.set("username", username);
  }

  const exposeDevLink =
    process.env.NODE_ENV !== "production" || process.env.ALLOW_DEV_MAGIC_LINK === "true";

  return NextResponse.json({
    sent: true,
    message: "Check your inbox for a one-time sign-in link.",
    ...(exposeDevLink ? { devMagicLink: verifyUrl.toString() } : {}),
  });
}
