export const ROUTES = {
  HOME: "/",

  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
    FORGOT_PASSWORD: "/forgot-password",
    VERIFY_OTP: "/verify-otp",
    RESET_PASSWORD: "/reset-password",
  },

  DASHBOARD: "/dashboard",

  CARDS: "/cards",
  CREATE_CARD: "/cards/create",
  CARD_PREVIEW: "/cards/preview",

  LEADS: "/leads",
  CUSTOMERS: "/customers",
  APPOINTMENTS: "/appointments",
  FOLLOW_UPS: "/follow-ups",
  
  ANALYTICS: "/analytics",
  NFC: "/nfc",
  QR: "/qr",

  AI_ASSISTANT: "/ai-assistant",
  NOTIFICATIONS: "/notifications",
  REPORTS: "/reports",

  PROFILE: "/profile",
  SETTINGS: "/settings",

  ADMIN: "/admin",

  ERRORS: {
    UNAUTHORIZED: "/unauthorized",
    NOT_FOUND: "/404",
  },
} as const;