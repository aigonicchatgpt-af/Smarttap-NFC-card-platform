import type { QrItem } from "./qrTypes";

export const DEFAULT_QR_CODES: QrItem[] = [
  {
    id: "qr-founder",
    name: "Founder Profile QR",
    url: "https://www.aigonicai.com",
    category: "business",
    status: "active",
    scans: 2486,
    todayScans: 62,
    lastScan: "3 minutes ago",
    createdAt:
      "2026-07-18T10:30:00.000Z",
    owner: "Arun N.",
    foreground: "#17122F",
    background: "#FFFFFF",
    color: "purple",
    history: [
      {
        id: "history-founder-1",
        action: "QR scanned",
        detail:
          "Opened successfully on Android Chrome.",
        time: "3 minutes ago",
      },
      {
        id: "history-founder-2",
        action: "QR created",
        detail:
          "Founder Profile QR was added to SmartTap.",
        time: "18 Jul 2026",
      },
    ],
  },
  {
    id: "qr-sales",
    name: "Sales Presentation QR",
    url: "https://www.aigonicai.com",
    category: "product",
    status: "active",
    scans: 1742,
    todayScans: 39,
    lastScan: "26 minutes ago",
    createdAt:
      "2026-07-24T08:10:00.000Z",
    owner: "Neela",
    foreground: "#0C254F",
    background: "#FFFFFF",
    color: "blue",
    history: [
      {
        id: "history-sales-1",
        action: "QR scanned",
        detail:
          "Opened from a desktop browser.",
        time: "26 minutes ago",
      },
      {
        id: "history-sales-2",
        action: "QR updated",
        detail:
          "Destination link was refreshed.",
        time: "24 Jul 2026",
      },
    ],
  },
  {
    id: "qr-workshop",
    name: "AI Workshop Registration",
    url: "https://www.aigonicai.com",
    category: "event",
    status: "inactive",
    scans: 936,
    todayScans: 0,
    lastScan: "2 days ago",
    createdAt:
      "2026-07-28T14:25:00.000Z",
    owner: "Jaheera",
    foreground: "#4A0D3D",
    background: "#FFFFFF",
    color: "pink",
    history: [
      {
        id: "history-workshop-1",
        action: "QR deactivated",
        detail:
          "Workshop registration QR was paused.",
        time: "2 days ago",
      },
      {
        id: "history-workshop-2",
        action: "QR created",
        detail:
          "Workshop QR was added to SmartTap.",
        time: "28 Jul 2026",
      },
    ],
  },
  {
    id: "qr-payment",
    name: "Premium Plan Payment",
    url: "https://www.aigonicai.com",
    category: "payment",
    status: "active",
    scans: 518,
    todayScans: 18,
    lastScan: "1 hour ago",
    createdAt:
      "2026-07-30T11:15:00.000Z",
    owner: "Finance Team",
    foreground: "#0D3F2E",
    background: "#FFFFFF",
    color: "green",
    history: [
      {
        id: "history-payment-1",
        action: "QR scanned",
        detail:
          "Payment destination opened successfully.",
        time: "1 hour ago",
      },
    ],
  },
];