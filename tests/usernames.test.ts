import { describe, expect, it, beforeEach } from "vitest";
import { resetLocalDatabaseForTests, sql } from "@/lib/db";
import { checkUsernameAvailability, validateUsernameFormat } from "@/lib/usernames";

describe("username validation rules", () => {
  it("accepts valid handles and normalizes case", () => {
    expect(validateUsernameFormat("Nova_01")).toEqual({
      valid: true,
      normalized: "nova_01",
    });
    expect(validateUsernameFormat("a.b_c")).toEqual({
      valid: true,
      normalized: "a.b_c",
    });
    expect(validateUsernameFormat("abc")).toEqual({
      valid: true,
      normalized: "abc",
    });
    expect(validateUsernameFormat("a".repeat(30))).toEqual({
      valid: true,
      normalized: "a".repeat(30),
    });
  });

  it("rejects handles outside 3-30 character bounds", () => {
    expect(validateUsernameFormat("ab").valid).toBe(false);
    expect(validateUsernameFormat("a".repeat(31)).valid).toBe(false);
  });

  it("rejects leading or trailing punctuation and invalid characters", () => {
    for (const invalid of [".nova", "nova.", "_nova", "nova_", "no..va", "no-va", "no va", "no@va"]) {
      expect(validateUsernameFormat(invalid).valid).toBe(false);
    }
  });

  it("blocks reserved words case-insensitively", () => {
    for (const reserved of ["admin", "ADMIN", "login", "api", "settings", "support", "dashboard"]) {
      const result = validateUsernameFormat(reserved);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain("reserved");
    }
  });

  it("blocks offensive terms", () => {
    expect(validateUsernameFormat("nazi_user").valid).toBe(false);
    expect(validateUsernameFormat("r.a.p.i.s.t").valid).toBe(false);
  });
});

describe("username availability against Postgres/PGlite", () => {
  beforeEach(async () => {
    await resetLocalDatabaseForTests();
  });

  it("enforces case-insensitive uniqueness, db reserved list, and active redirects", async () => {
    const initial = await checkUsernameAvailability("Creator.One");
    expect(initial.available).toBe(true);
    expect(initial.normalized).toBe("creator.one");

    const [user] = await sql<{ id: string }>(
      "INSERT INTO users (email) VALUES ($1) RETURNING id",
      ["owner@example.com"],
    );
    const [profile] = await sql<{ id: string }>(
      "INSERT INTO profiles (user_id, username, display_name) VALUES ($1, $2, $3) RETURNING id",
      [user.id, "creator.one", "Creator One"],
    );

    const dup = await checkUsernameAvailability("CREATOR.ONE");
    expect(dup.available).toBe(false);

    await sql("INSERT INTO reserved_usernames (username, reason) VALUES ($1, $2)", [
      "vip.brand",
      "brand",
    ]);
    expect((await checkUsernameAvailability("VIP.BRAND")).available).toBe(false);

    const future = new Date(Date.now() + 86_400_000).toISOString();
    await sql(
      "INSERT INTO username_redirects (old_username, profile_id, expires_at) VALUES ($1, $2, $3)",
      ["old.handle", profile.id, future],
    );
    expect((await checkUsernameAvailability("OLD.HANDLE")).available).toBe(false);
  });
});
