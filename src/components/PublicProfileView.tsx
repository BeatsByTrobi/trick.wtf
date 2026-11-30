import { ArrowUpRight, BadgeCheck, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import { LinkIcon } from "@/components/LinkIcon";
import { getSocialPlatformLabel, SocialIcon } from "@/components/SocialIcon";
import { SITE_NAME } from "@/lib/site";
import { getButtonStyleClasses, resolveBackground, resolveTheme } from "@/lib/themes";
import type { PublicProfileData } from "@/lib/types";

function getInitials(displayName: string, username: string): string {
  const source = (displayName || username).trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function PublicProfileView({ data }: { data: PublicProfileData }) {
  const { profile, plan, links, socialLinks } = data;
  const theme = resolveTheme(profile.theme_json);
  const background = resolveBackground(profile.background_json);
  const buttonStyleClasses = getButtonStyleClasses(profile.button_style);
  const displayName = profile.display_name || profile.username;
  const hideBranding = plan === "pro" && Boolean(theme.hideBranding);

  const pageBackgroundStyle =
    background.type === "solid"
      ? { backgroundColor: background.value }
      : background.type === "image"
        ? {
            backgroundImage: `url(${background.value})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }
        : { background: background.value };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-x-hidden px-4 py-10 sm:py-16"
      style={{
        ...pageBackgroundStyle,
        color: theme.textColor,
      }}
    >
      <div
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background: `radial-gradient(600px circle at 50% 0%, ${theme.glowColor}, transparent 65%)`,
        }}
      />

      <main className="relative z-10 w-full max-w-[440px]">
        <section
          className="overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-xl"
          style={{
            backgroundColor: theme.cardColor,
            borderColor: theme.cardBorderColor,
            boxShadow: `0 24px 80px -24px ${theme.glowColor}`,
          }}
        >
          {profile.banner_url ? (
            <div className="h-28 w-full overflow-hidden border-b border-white/10">
              <img
                src={profile.banner_url}
                alt={`${displayName} profile banner`}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              className="h-20 w-full"
              style={{
                background: `linear-gradient(135deg, ${theme.glowColor}, transparent 75%)`,
              }}
            />
          )}

          <div className="-mt-11 flex flex-col items-center px-6 pb-7 text-center sm:px-8">
            <div
              className="relative mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 shadow-lg"
              style={{
                borderColor: theme.accentColor,
                backgroundColor: "#0f111a",
                boxShadow: `0 0 32px -4px ${theme.glowColor}`,
              }}
            >
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.avatar_alt || `${displayName} avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  className="text-2xl font-semibold tracking-tight"
                  style={{ color: theme.textColor }}
                >
                  {getInitials(displayName, profile.username)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <h1 className="text-2xl font-semibold tracking-tight">{displayName}</h1>
              {profile.verified && (
                <span
                  title="Verified profile"
                  aria-label="Verified profile"
                  className="inline-flex items-center"
                  style={{ color: theme.accentColor }}
                >
                  <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                </span>
              )}
              {plan === "pro" && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider"
                  style={{
                    borderColor: `${theme.accentColor}66`,
                    backgroundColor: `${theme.accentColor}1f`,
                    color: theme.textColor,
                  }}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Pro
                </span>
              )}
            </div>

            <p className="mt-1 font-mono text-xs tracking-wide" style={{ color: theme.mutedColor }}>
              @{profile.username}
            </p>

            {(profile.location || profile.pronouns) && (
              <div
                className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs"
                style={{ color: theme.mutedColor }}
              >
                {profile.location && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {profile.location}
                  </span>
                )}
                {profile.pronouns && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                    {profile.pronouns}
                  </span>
                )}
              </div>
            )}

            {profile.bio && (
              <p
                className="mt-4 max-w-[34ch] text-sm leading-relaxed"
                style={{ color: theme.mutedColor }}
              >
                {profile.bio}
              </p>
            )}

            {socialLinks.length > 0 && (
              <nav aria-label="Social links" className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.platform === "email" ? undefined : "_blank"}
                    rel={social.platform === "email" ? undefined : "noopener noreferrer"}
                    aria-label={getSocialPlatformLabel(social.platform)}
                    title={getSocialPlatformLabel(social.platform)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-transform duration-150 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    style={{ color: theme.textColor }}
                  >
                    <SocialIcon platform={social.platform} className="h-5 w-5" />
                  </a>
                ))}
              </nav>
            )}

            <div className="mt-7 flex w-full flex-col gap-3">
              {links.length > 0 ? (
                links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${buttonStyleClasses}`}
                    style={{
                      backgroundColor:
                        profile.button_style === "outline" ? "transparent" : theme.buttonBg,
                      borderColor:
                        profile.button_style === "outline"
                          ? theme.accentColor
                          : theme.cardBorderColor,
                      color: theme.buttonText,
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5"
                        style={{ color: theme.accentColor }}
                      >
                        <LinkIcon icon={link.icon} className="h-4 w-4" />
                      </span>
                      <span className="truncate">{link.title}</span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </a>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center text-xs text-slate-400">
                  No links added yet.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 mt-10 flex items-center justify-center gap-4 text-xs text-slate-400">
        {!hideBranding && (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-medium text-slate-300 backdrop-blur-md transition hover:border-white/20 hover:text-white"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: theme.accentColor }}
            />
            {SITE_NAME}
          </Link>
        )}
      </footer>
    </div>
  );
}
