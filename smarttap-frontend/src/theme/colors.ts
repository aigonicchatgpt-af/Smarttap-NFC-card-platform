export const colors = {
  primary: "#6C3BFF",
  primaryDark: "#4A1DBE",
  primaryLight: "#A855F7",

  darkIndigo: "#0E0B2F",
  darkIndigoSoft: "#17133F",
  darkIndigoLight: "#211B52",

  background: "#FFFFFF",
  backgroundSoft: "#F8FAFC",
  surface: "#FFFFFF",

  purpleLight: "#EDE9FE",
  lavender: "#D6BBFB",
  softViolet: "#F3E8FF",

  success: "#22C55E",
  info: "#3B82F6",
  warning: "#FACC15",
  orange: "#FB923C",
  pink: "#EC4899",
  danger: "#EF4444",
  cyan: "#06B6D4",

  textPrimary: "#0E0B2F",
  textSecondary: "#5F5B75",
  textMuted: "#8D89A0",
  textWhite: "#FFFFFF",

  border: "#E8E5F0",
  borderPurple: "#D6BBFB",

  overlay: "rgba(14, 11, 47, 0.55)",
} as const;

export const gradients = {
  primary: "linear-gradient(135deg, #6C3BFF 0%, #A855F7 100%)",

  dark: "linear-gradient(135deg, #0E0B2F 0%, #211B52 100%)",

  darkVertical: "linear-gradient(180deg, #0E0B2F 0%, #17133F 100%)",

  softPurple:
    "linear-gradient(135deg, #FFFFFF 0%, #F3E8FF 55%, #EDE9FE 100%)",

  cardGlow:
    "linear-gradient(135deg, rgba(108,59,255,0.12), rgba(168,85,247,0.04))",

  aiGlow:
    "linear-gradient(135deg, #0E0B2F 0%, #4A1DBE 55%, #A855F7 100%)",
} as const;

export type ColorName = keyof typeof colors;