import type { ButtonStyle, ProfileBackground, ProfileTheme } from "@/lib/types";

export const DEFAULT_THEME: ProfileTheme = {
  preset: "obsidian-glass",
  mode: "dark",
  accentColor: "#a855f7",
  textColor: "#f8fafc",
  mutedColor: "#94a3b8",
  cardColor: "rgba(15, 17, 26, 0.72)",
  cardBorderColor: "rgba(255, 255, 255, 0.1)",
  buttonBg: "rgba(255, 255, 255, 0.06)",
  buttonText: "#f8fafc",
  glowColor: "rgba(168, 85, 247, 0.28)",
  hideBranding: false,
};

export const DEFAULT_BACKGROUND: ProfileBackground = {
  type: "gradient",
  value: "radial-gradient(circle at 20% 15%, rgba(168, 85, 247, 0.24), transparent 48%), radial-gradient(circle at 80% 85%, rgba(56, 189, 248, 0.16), transparent 45%), #07080d",
  overlayOpacity: 0,
};

export function resolveTheme(themeJson: Partial<ProfileTheme> | null | undefined): ProfileTheme {
  return {
    ...DEFAULT_THEME,
    ...(themeJson ?? {}),
  };
}

export function resolveBackground(
  backgroundJson: Partial<ProfileBackground> | null | undefined,
): ProfileBackground {
  return {
    ...DEFAULT_BACKGROUND,
    ...(backgroundJson ?? {}),
  };
}

export function getButtonStyleClasses(buttonStyle: ButtonStyle): string {
  switch (buttonStyle) {
    case "square":
      return "rounded-none border";
    case "outline":
      return "rounded-xl border-2 bg-transparent";
    case "rounded":
      return "rounded-full border";
    case "glass":
    default:
      return "rounded-2xl border backdrop-blur-md";
  }
}
