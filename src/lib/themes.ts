import type { ButtonStyle, ProfileBackground, ProfileTheme } from "@/lib/types";

export const DEFAULT_THEME: ProfileTheme = {
  preset: "graphite",
  mode: "dark",
  accentColor: "#ededed",
  textColor: "#ededed",
  mutedColor: "#a1a1a6",
  cardColor: "#19191b",
  cardBorderColor: "rgba(237, 237, 237, 0.08)",
  buttonBg: "#232325",
  buttonText: "#ededed",
  glowColor: "transparent",
  hideBranding: false,
};

export const DEFAULT_BACKGROUND: ProfileBackground = {
  type: "solid",
  value: "#141415",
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
      return "rounded-lg border bg-transparent";
    case "rounded":
      return "rounded-full border";
    case "glass":
    default:
      return "rounded-lg border";
  }
}
