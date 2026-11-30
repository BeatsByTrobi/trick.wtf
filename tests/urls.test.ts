import { describe, expect, it } from "vitest";
import { validateExternalUrl } from "@/lib/urls";

describe("URL validation and normalization", () => {
  it("normalizes valid http and https URLs", () => {
    const res = validateExternalUrl("  HTTPS://Example.COM/path?a=1 ");
    expect(res.valid).toBe(true);
    expect(res.normalized).toBe("https://example.com/path?a=1");
    expect(res.flagged).toBe(false);
  });

  it("rejects unsafe protocols", () => {
    for (const unsafe of [
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "ftp://files.example.com/a",
      "not-a-url",
    ]) {
      expect(validateExternalUrl(unsafe).valid).toBe(false);
    }
  });

  it("supports mailto only when explicitly enabled", () => {
    expect(validateExternalUrl("mailto:Hello@Example.com").valid).toBe(false);
    const allowed = validateExternalUrl("mailto:Hello@Example.com", { allowMailto: true });
    expect(allowed.valid).toBe(true);
    expect(allowed.normalized).toBe("mailto:hello@example.com");
  });

  it("flags blocklisted phishing and tracker domains including subdomains", () => {
    const direct = validateExternalUrl("https://grabify.link/abc123");
    expect(direct.valid).toBe(true);
    expect(direct.flagged).toBe(true);

    const sub = validateExternalUrl("https://sub.iplogger.org/track");
    expect(sub.valid).toBe(true);
    expect(sub.flagged).toBe(true);
  });
});
