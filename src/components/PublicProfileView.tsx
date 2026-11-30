import { ArrowUpRight, BadgeCheck } from "lucide-react";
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

export function ProfileCard({
  data,
  compact = false,
  showAddressHeader = true,
}: {
  data: PublicProfileData;
  compact?: boolean;
  showAddressHeader?: boolean;
}) {
  const { profile, plan, links, socialLinks } = data;
  const theme = resolveTheme(profile.theme_json);
  const buttonStyleClasses = getButtonStyleClasses(profile.button_style);
  const displayName = profile.display_name || profile.username;
  const metaParts = [profile.location, profile.pronouns].filter(Boolean);

  return (
    <section
      className="overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: theme.cardColor,
        borderColor: theme.cardBorderColor,
        color: theme.textColor,
      }}
    >
      {showAddressHeader && (
        <div
          className="flex h-10 items-center justify-between border-b px-4"
          style={{ borderColor: theme.cardBorderColor }}
        >
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-[#a1a1a6]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4cc38a]" />
            <span className="truncate">
              {SITE_NAME}/{profile.username}
            </span>
          </div>
          {plan === "pro" && (
            <span className="font-mono text-xs text-[#85858b]">Pro</span>
          )}
        </div>
      )}

      {profile.banner_url && (
        <div
          className="h-28 w-full overflow-hidden border-b"
          style={{ borderColor: theme.cardBorderColor }}
        >
          <img
            src={profile.banner_url}
            alt={`${displayName} profile banner`}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className={compact ? "p-5" : "p-6"}>
        <div className="flex items-start gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-[#232325]"
            style={{ borderColor: theme.cardBorderColor }}
          >
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.avatar_alt || `${displayName} avatar`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-base font-medium text-[#ededed]">
                {getInitials(displayName, profile.username)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 pt-1">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-xl font-medium leading-6 text-[#ededed]">
                {displayName}
              </h1>
              {profile.verified && (
                <span title="Verified profile" aria-label="Verified profile" className="shrink-0 text-[#a1a1a6]">
                  <BadgeCheck className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </span>
              )}
            </div>

            <p className="mt-1 font-mono text-xs leading-4 text-[#85858b]">
              @{profile.username}
            </p>

            {metaParts.length > 0 && (
              <p className="mt-2 text-xs leading-4 text-[#85858b]">
                {metaParts.join(" · ")}
              </p>
            )}
          </div>
        </div>

        {profile.bio && (
          <p
            className="mt-4 text-sm leading-5"
            style={{ color: theme.mutedColor }}
          >
            {profile.bio}
          </p>
        )}

        {socialLinks.length > 0 && (
          <nav aria-label="Social links" className="mt-5 flex flex-wrap items-center gap-2">
            {socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target={social.platform === "email" ? undefined : "_blank"}
                rel={social.platform === "email" ? undefined : "noopener noreferrer"}
                aria-label={getSocialPlatformLabel(social.platform)}
                title={getSocialPlatformLabel(social.platform)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] text-[#a1a1a6] transition-colors duration-150 ease-[var(--ease-out-quint)] hover:border-[#ededed]/[0.16] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
              >
                <SocialIcon platform={social.platform} className="h-4 w-4" />
              </a>
            ))}
          </nav>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {links.length > 0 ? (
            links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex h-12 w-full items-center justify-between gap-3 px-4 text-left text-sm font-normal transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-quint)] hover:border-[#ededed]/[0.18] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] ${buttonStyleClasses}`}
                style={{
                  backgroundColor:
                    profile.button_style === "outline" ? "transparent" : theme.buttonBg,
                  borderColor: theme.cardBorderColor,
                  color: theme.buttonText,
                }}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[#85858b] transition-colors duration-150 group-hover:text-[#ededed]">
                    <LinkIcon icon={link.icon} className="h-4 w-4" />
                  </span>
                  <span className="truncate">{link.title}</span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#85858b] transition-colors duration-150 group-hover:text-[#ededed]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-[#ededed]/[0.08] px-4 py-6 text-center text-xs text-[#85858b]">
              No links published
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function PublicProfileView({ data }: { data: PublicProfileData }) {
  const { profile, plan } = data;
  const theme = resolveTheme(profile.theme_json);
  const background = resolveBackground(profile.background_json);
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
        : { backgroundColor: "#141415" };

  return (
    <div
      className="flex min-h-dvh w-full flex-col items-center justify-between px-4 py-12 sm:py-16"
      style={{
        ...pageBackgroundStyle,
        color: theme.textColor,
      }}
    >
      <main className="w-full max-w-md">
        <ProfileCard data={data} />
      </main>

      <footer className="mt-10 flex items-center justify-center">
        {!hideBranding && (
          <Link
            href="/"
            className="font-mono text-xs text-[#85858b] transition-colors duration-150 hover:text-[#ededed]"
          >
            {SITE_NAME}
          </Link>
        )}
      </footer>
    </div>
  );
}
