import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(): Promise<NextResponse> {
  await ensureSeeded();
  const session = await getCurrentSession();
  return NextResponse.json(
    {
      user: session?.user ?? null,
      profile: session?.profile ?? null,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
