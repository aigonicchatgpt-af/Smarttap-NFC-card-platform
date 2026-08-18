import { authFetch } from "../auth/authApi";

/* =========================================================
   TYPES
========================================================= */

export type AnalyticsDashboard = {
  total_views: number;
  today_views: number;
  monthly_views: number;

  total_qr_scans: number;
  total_nfc_taps: number;

  total_phone_clicks: number;
  total_email_clicks: number;
  total_whatsapp_clicks: number;
  total_website_clicks: number;

  top_cards: TopAnalyticsCard[];
};

export type TopAnalyticsCard = {
  card_id?: number;
  card_name: string;
  views: number;
  interactions?: number;
};

export type AnalyticsEvent = {
  id: number;
  card_id: number;
  event_type: string;

  visitor_ip: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;

  created_at: string;
};

export type TrackAnalyticsPayload = {
  card_id: number;
  event_type: string;

  visitor_ip?: string;
  device?: string;
  browser?: string;
  os?: string;
  country?: string;
  city?: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};

/* =========================================================
   SAFE JSON READER
========================================================= */

async function readJson<T>(
  response: Response,
): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (error) {
    console.error(
      "Unable to parse analytics API response:",
      error,
    );

    throw new Error(
      "Unable to read analytics API response.",
    );
  }
}

/* =========================================================
   ERROR HELPER
========================================================= */

function throwAnalyticsError(
  data: ApiError,
  fallback: string,
): never {
  throw new Error(
    data.detail ||
      data.message ||
      fallback,
  );
}

/* =========================================================
   GET DASHBOARD ANALYTICS

   GET /analytics/dashboard
========================================================= */

export async function getAnalyticsDashboard():
Promise<AnalyticsDashboard> {
  const response = await authFetch(
    "/analytics/dashboard",
    {
      method: "GET",
    },
  );

  const data = await readJson<
    AnalyticsDashboard | ApiError
  >(response);

  if (!response.ok) {
    throwAnalyticsError(
      data as ApiError,
      "Unable to load analytics dashboard.",
    );
  }

  return data as AnalyticsDashboard;
}

/* =========================================================
   GET CARD ANALYTICS

   GET /analytics/card/{cardId}
========================================================= */

export async function getCardAnalytics(
  cardId: number,
): Promise<AnalyticsEvent[]> {
  const response = await authFetch(
    `/analytics/card/${cardId}`,
    {
      method: "GET",
    },
  );

  const data = await readJson<
    AnalyticsEvent[] | ApiError
  >(response);

  if (!response.ok) {
    throwAnalyticsError(
      data as ApiError,
      "Unable to load card analytics.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid card analytics response.",
    );
  }

  return data;
}

/* =========================================================
   TRACK EVENT

   POST /analytics/track
========================================================= */

export async function trackAnalyticsEvent(
  payload: TrackAnalyticsPayload,
): Promise<AnalyticsEvent> {
  const response = await authFetch(
    "/analytics/track",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(payload),
    },
  );

  const data = await readJson<
    AnalyticsEvent | ApiError
  >(response);

  if (!response.ok) {
    throwAnalyticsError(
      data as ApiError,
      "Unable to track analytics event.",
    );
  }

  return data as AnalyticsEvent;
}