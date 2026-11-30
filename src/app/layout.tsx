import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { getAppOrigin, SITE_NAME } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getAppOrigin()),
  title: {
    default: `${SITE_NAME} — Short link pages`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Claim a short custom handle and publish a server-rendered link page in seconds.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Short link pages`,
    description:
      "Claim a short custom handle and publish a server-rendered link page in seconds.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Short link pages`,
    description:
      "Claim a short custom handle and publish a server-rendered link page in seconds.",
  },
};

export const viewport: Viewport = {
  themeColor: "#141415",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-[#141415] font-sans text-[#ededed] antialiased selection:bg-[#ededed]/15 selection:text-[#ededed]">
        {children}
      </body>
    </html>
  );
}
