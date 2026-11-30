export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME?.trim() || "trick.wtf";

export function getAppOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}

export function getDisplayHost(): string {
  try {
    return new URL(getAppOrigin()).host.replace(/^www\./, "");
  } catch {
    return SITE_NAME;
  }
}
