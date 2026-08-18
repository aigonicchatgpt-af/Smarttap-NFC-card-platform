import { authFetch } from "../auth/authApi";

export type TopReportCard = {
  id: number;
  card_name: string;
  slug: string;
  is_active: boolean;
  is_public: boolean;
  views: number;
  qr_scans: number;
  nfc_taps: number;
  shares: number;
  interactions: number;
  score: number;
};

export type DashboardReport = {
  total_customers: number;
  active_customers: number;
  total_leads: number;
  qualified_leads: number;
  converted_leads: number;
  conversion_rate: number;

  total_appointments: number;
  total_followups: number;
  total_documents: number;

  total_cards: number;
  active_cards: number;
  public_cards: number;

  total_views: number;
  total_qr_scans: number;
  total_nfc_taps: number;
  total_shares: number;
  total_phone_clicks: number;
  total_email_clicks: number;
  total_whatsapp_clicks: number;
  total_website_clicks: number;
  total_contact_saves: number;

  total_revenue: number;

  top_cards: TopReportCard[];
};

export type LeadReport = {
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  converted: number;
  lost?: number;
  conversion_rate?: number;
};

export type CustomerReport = {
  total: number;
  active: number;
  inactive: number;
  business: number;
  individual: number;
};

export type AppointmentReport = {
  today: number;
  completed: number;
  pending: number;
};

export type FollowupReport = {
  pending: number;
  completed: number;
  overdue: number;
};

export type SourceReportItem = {
  source: string;
  count: number;
};

type ApiError = {
  detail?: string;
  message?: string;
};

async function readJson<T>(
  response: Response,
): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new Error(
      "Unable to read report API response.",
      { cause: error },
    );
  }
}

function throwReportError(
  data: ApiError,
  fallback: string,
): never {
  throw new Error(
    data.detail ||
      data.message ||
      fallback,
  );
}

async function getReport<T>(
  path: string,
  fallback: string,
): Promise<T> {
  const response = await authFetch(
    path,
    {
      method: "GET",
    },
  );

  const data =
    await readJson<T | ApiError>(
      response,
    );

  if (!response.ok) {
    throwReportError(
      data as ApiError,
      fallback,
    );
  }

  return data as T;
}

export function getDashboardReport():
Promise<DashboardReport> {
  return getReport<DashboardReport>(
    "/reports/dashboard",
    "Unable to load dashboard report.",
  );
}

export function getLeadReport():
Promise<LeadReport> {
  return getReport<LeadReport>(
    "/reports/leads",
    "Unable to load lead report.",
  );
}

export function getCustomerReport():
Promise<CustomerReport> {
  return getReport<CustomerReport>(
    "/reports/customers",
    "Unable to load customer report.",
  );
}

export function getAppointmentReport():
Promise<AppointmentReport> {
  return getReport<AppointmentReport>(
    "/reports/appointments",
    "Unable to load appointment report.",
  );
}

export function getFollowupReport():
Promise<FollowupReport> {
  return getReport<FollowupReport>(
    "/reports/followups",
    "Unable to load follow-up report.",
  );
}

export async function getSourceReport():
Promise<SourceReportItem[]> {
  const data =
    await getReport<
      SourceReportItem[]
    >(
      "/reports/sources",
      "Unable to load source report.",
    );

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid source report response.",
    );
  }

  return data;
}
