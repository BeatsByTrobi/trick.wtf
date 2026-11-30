const BLOCKED_DOMAINS = new Set<string>([
  "malware.testing.google.test",
  "phishing.example.invalid",
  "testsafebrowsing.appspot.com",
  "grabify.link",
  "iplogger.org",
  "iplogger.co",
  "2no.co",
  "yip.su",
  "bmwforum.co",
  "leancoding.co",
]);

export interface UrlValidationResult {
  valid: boolean;
  normalized?: string;
  flagged?: boolean;
  reason?: string;
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (BLOCKED_DOMAINS.has(lower)) {
    return true;
  }
  for (const blocked of BLOCKED_DOMAINS) {
    if (lower.endsWith(`.${blocked}`)) {
      return true;
    }
  }
  return false;
}

export function validateExternalUrl(
  rawUrl: string,
  options: { allowMailto?: boolean } = {},
): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (trimmed === "") {
    return { valid: false, reason: "URL is required." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: "Enter a valid URL starting with https:// or http://." };
  }

  const protocol = parsed.protocol.toLowerCase();
  if (options.allowMailto && protocol === "mailto:") {
    const address = parsed.pathname.trim();
    if (!address || !address.includes("@")) {
      return { valid: false, reason: "Enter a valid email address." };
    }
    return {
      valid: true,
      normalized: `mailto:${address.toLowerCase()}`,
      flagged: false,
    };
  }

  if (protocol !== "https:" && protocol !== "http:") {
    return { valid: false, reason: "Only http:// and https:// URLs are allowed." };
  }

  if (!parsed.hostname || !parsed.hostname.includes(".")) {
    return { valid: false, reason: "URL must include a valid domain name." };
  }

  const flagged = isBlockedHostname(parsed.hostname);
  return {
    valid: true,
    normalized: parsed.toString(),
    flagged,
    reason: flagged ? "This domain is flagged as potentially unsafe." : undefined,
  };
}
