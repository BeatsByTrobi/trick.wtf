import { beforeEach, describe, expect, it } from "vitest";
import {
  authenticateWithPassword,
  consumeMagicLink,
  createMagicLink,
  createSession,
  createUserWithPassword,
  getSessionByToken,
} from "@/lib/auth";
import { resetLocalDatabaseForTests, sql } from "@/lib/db";
import { claimUsernameForUser, lookupPublicProfile } from "@/lib/profiles";

describe("auth, username claiming, and public profile lookup", () => {
  beforeEach(async () => {
    await resetLocalDatabaseForTests();
  });

  it("creates users, verifies passwords, issues sessions, and claims unique handles", async () => {
    const created = await createUserWithPassword("Alice@Example.com", "supersecret99");
    expect(created.error).toBeUndefined();
    expect(created.user?.email).toBe("alice@example.com");

    const duplicate = await createUserWithPassword("alice@example.com", "anotherpass99");
    expect(duplicate.error).toBeDefined();

    const badLogin = await authenticateWithPassword("alice@example.com", "wrongpassword");
    expect(badLogin.error).toBeDefined();

    const goodLogin = await authenticateWithPassword("alice@example.com", "supersecret99");
    expect(goodLogin.user?.id).toBe(created.user?.id);

    const session = await createSession(created.user!.id);
    const resolved = await getSessionByToken(session.token);
    expect(resolved?.user.id).toBe(created.user?.id);
    expect(resolved?.profile).toBeNull();

    const claimed = await claimUsernameForUser({
      userId: created.user!.id,
      username: "Alice.Bio",
      displayName: "Alice",
      bio: "Building cool stuff.",
    });
    expect(claimed.error).toBeUndefined();
    expect(claimed.profile?.username).toBe("alice.bio");

    const secondUser = await createUserWithPassword("bob@example.com", "bobsecret99");
    const dupClaim = await claimUsernameForUser({
      userId: secondUser.user!.id,
      username: "ALICE.BIO",
    });
    expect(dupClaim.error).toBeDefined();
  });

  it("consumes magic links once and rejects replays", async () => {
    const issued = await createMagicLink("magic@example.com");
    expect(issued.token).toBeTruthy();

    const first = await consumeMagicLink(issued.token!);
    expect(first.user?.email).toBe("magic@example.com");

    const replay = await consumeMagicLink(issued.token!);
    expect(replay.error).toBeDefined();
    expect(replay.user).toBeUndefined();
  });

  it("filters scheduled and disabled links, handles redirects, disabled profiles, and 404s", async () => {
    const created = await createUserWithPassword("creator@example.com", "password123");
    const claimed = await claimUsernameForUser({
      userId: created.user!.id,
      username: "creator",
      displayName: "Creator",
      bio: "Hello world",
    });
    const profileId = claimed.profile!.id;

    const past = new Date(Date.now() - 3_600_000).toISOString();
    const future = new Date(Date.now() + 3_600_000).toISOString();

    await sql(
      "INSERT INTO links (profile_id, title, url, position, enabled) VALUES ($1, $2, $3, 0, TRUE)",
      [profileId, "Visible Link", "https://example.com/live"],
    );
    await sql(
      "INSERT INTO links (profile_id, title, url, position, enabled) VALUES ($1, $2, $3, 1, FALSE)",
      [profileId, "Disabled Link", "https://example.com/off"],
    );
    await sql(
      "INSERT INTO links (profile_id, title, url, position, enabled, scheduled_start) VALUES ($1, $2, $3, 2, TRUE, $4)",
      [profileId, "Future Link", "https://example.com/future", future],
    );
    await sql(
      "INSERT INTO links (profile_id, title, url, position, enabled, scheduled_end) VALUES ($1, $2, $3, 3, TRUE, $4)",
      [profileId, "Expired Link", "https://example.com/expired", past],
    );

    const found = await lookupPublicProfile("CREATOR");
    expect(found.status).toBe("found");
    if (found.status === "found") {
      expect(found.data.links.map((link) => link.title)).toEqual(["Visible Link"]);
    }

    await sql(
      "INSERT INTO username_redirects (old_username, profile_id, expires_at) VALUES ($1, $2, $3)",
      ["oldcreator", profileId, future],
    );
    const redirected = await lookupPublicProfile("oldcreator");
    expect(redirected).toEqual({ status: "redirect", targetUsername: "creator" });

    expect(await lookupPublicProfile("does_not_exist")).toEqual({ status: "not_found" });

    await sql("UPDATE profiles SET published = FALSE WHERE id = $1", [profileId]);
    const disabled = await lookupPublicProfile("creator");
    expect(disabled.status).toBe("disabled");
  });
});
