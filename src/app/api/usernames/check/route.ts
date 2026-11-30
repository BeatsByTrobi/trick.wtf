import { NextResponse } from "next/server";
import { rateLimitedResponse } from "@/lib/http";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";
import { checkUsernameAvailability } from "@/lib/usernames";

export async function GET(request: Request): Promise<NextResponse> {
  const limit = checkRateLimit("username-check", getClientIdentifier(request.headers), 60, 60_000);
  if (!limit.allowed) {
    return rateLimitedResponse(limit.retryAfterSeconds);
  }

  await ensureSeeded();

  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username") ?? "";

  const result = await checkUsernameAvailability(username);
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
