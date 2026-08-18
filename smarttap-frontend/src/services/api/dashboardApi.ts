import { authFetch } from "../auth/authApi";

export type DashboardMetrics = {
  total_profile_views: number;
  total_leads: number;
  qualified_leads: number;
  active_customers: number;
  lead_conversion: number;
  total_companies: number;
  total_cards: number;
  total_documents: number;
  today_appointments: number;
  pending_followups: number;
};

export type WeeklyAnalyticsItem = {
  day: string;
  views: number;
  leads: number;
};

export type DashboardActivity = {
  id: string;
  type: string;
  title: string;
  description: string;
  created_at?: string | null;
};

export type DashboardTopCard = {
  id: number;
  name: string;
  type: string;
  views: number;
  taps: number;
  shares: number;
  leads: number;
  conversion: number;
  initials: string;
};

export type DashboardUser = {
  id: number;
  full_name: string;
  email: string;
  role?: string | null;
};

export type DashboardData = {
  metrics: DashboardMetrics;
  weekly_analytics: WeeklyAnalyticsItem[];
  recent_activity: DashboardActivity[];
  top_cards: DashboardTopCard[];
  user: DashboardUser;
};

type DashboardApiResponse = {
  success: boolean;
  data: DashboardData;
  detail?: string;
  message?: string;
};

export async function getDashboard(): Promise<DashboardData> {
  const response = await authFetch(
    "/dashboard/",
    {
      method: "GET",
    },
  );

  let result: DashboardApiResponse;

  try {
    result =
      (await response.json()) as DashboardApiResponse;
  } catch (error) {
    throw new Error(
      "Unable to read dashboard information from SmartTap server.",
      {
        cause: error,
      },
    );
  }

  if (!response.ok) {
    throw new Error(
      result.detail ||
        result.message ||
        "Unable to load SmartTap dashboard.",
    );
  }

  if (
    !result.success ||
    !result.data
  ) {
    throw new Error(
      "Dashboard data was not returned correctly.",
    );
  }

  return result.data;
}
