import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getAppOrigin, SITE_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getAppOrigin()),
  title: {
    default: `${SITE_NAME} — Your link-in-bio, crafted for speed`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Claim a short custom link-in-bio profile in seconds. Server-rendered, mobile-first, and built to look sharp everywhere you share it.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Your link-in-bio, crafted for speed`,
    description:
      "Claim a short custom link-in-bio profile in seconds. Server-rendered, mobile-first, and built to look sharp everywhere you share it.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Your link-in-bio, crafted for speed`,
    description:
      "Claim a short custom link-in-bio profile in seconds. Server-rendered, mobile-first, and built to look sharp everywhere you share it.",
  },
};

export const viewport: Viewport = {
  themeColor: "#07080d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased selection:bg-purple-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
