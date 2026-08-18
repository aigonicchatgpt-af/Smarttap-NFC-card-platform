export type QrStatus =
  | "active"
  | "inactive"
  | "expired";

export type QrCategory =
  | "business"
  | "event"
  | "product"
  | "payment"
  | "other";

export type QrColor =
  | "purple"
  | "blue"
  | "pink"
  | "green"
  | "orange";

export type QrHistoryItem = {
  id: string;
  action: string;
  detail: string;
  time: string;
};

export type QrItem = {
  id: string;
  name: string;
  url: string;
  category: QrCategory;
  status: QrStatus;
  scans: number;
  todayScans: number;
  lastScan: string;
  createdAt: string;
  owner: string;
  foreground: string;
  background: string;
  color: QrColor;
  history: QrHistoryItem[];
};

export type QrFormState = {
  name: string;
  url: string;
  category: QrCategory;
  owner: string;
  foreground: string;
  background: string;
  color: QrColor;
};

export type QrFilterStatus =
  | "all"
  | QrStatus;

export type QrFilterCategory =
  | "all"
  | QrCategory;

export type QrSortMode =
  | "newest"
  | "scans"
  | "name";

export type QrStats = {
  total: number;
  active: number;
  inactive: number;
  expired: number;
  totalScans: number;
  todayScans: number;
  conversion: number;
};

export type QrDownloadFormat =
  | "png"
  | "svg";