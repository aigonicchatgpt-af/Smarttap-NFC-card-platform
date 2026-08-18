import QRCode from "qrcode";

import type {
  QrItem,
  QrStats,
} from "./qrTypes";

export function formatQrDate(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
    },
  ).format(new Date(value));
}

export function validateQrUrl(
  value: string,
): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

export function calculateQrStats(
  items: QrItem[],
): QrStats {
  const active = items.filter(
    (item) =>
      item.status === "active",
  ).length;

  const inactive = items.filter(
    (item) =>
      item.status === "inactive",
  ).length;

  const expired = items.filter(
    (item) =>
      item.status === "expired",
  ).length;

  const totalScans =
    items.reduce(
      (sum, item) =>
        sum + item.scans,
      0,
    );

  const todayScans =
    items.reduce(
      (sum, item) =>
        sum + item.todayScans,
      0,
    );

  const conversion =
    totalScans > 0
      ? Math.min(
          99.9,
          Number(
            (
              45 +
              active * 4.8 +
              todayScans / 60
            ).toFixed(1),
          ),
        )
      : 0;

  return {
    total: items.length,
    active,
    inactive,
    expired,
    totalScans,
    todayScans,
    conversion,
  };
}

export async function generateQrDataUrl(
  item: Pick<
    QrItem,
    | "url"
    | "foreground"
    | "background"
  >,
  width = 1200,
): Promise<string> {
  return QRCode.toDataURL(
    item.url,
    {
      width,
      margin: 3,
      errorCorrectionLevel: "H",
      color: {
        dark:
          item.foreground,
        light:
          item.background,
      },
    },
  );
}

export async function generateQrSvg(
  item: Pick<
    QrItem,
    | "url"
    | "foreground"
    | "background"
  >,
): Promise<string> {
  return QRCode.toString(
    item.url,
    {
      type: "svg",
      margin: 3,
      errorCorrectionLevel: "H",
      color: {
        dark:
          item.foreground,
        light:
          item.background,
      },
    },
  );
}

export function downloadBlob(
  data: BlobPart,
  fileName: string,
  type: string,
): void {
  const blob =
    new Blob(
      [data],
      { type },
    );

  const url =
    URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;

  document.body.appendChild(
    anchor,
  );

  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

export async function downloadQrPng(
  item: QrItem,
): Promise<void> {
  const dataUrl =
    await generateQrDataUrl(
      item,
      1200,
    );

  const anchor =
    document.createElement("a");

  anchor.href = dataUrl;
  anchor.download =
    `${item.name}.png`;

  document.body.appendChild(
    anchor,
  );

  anchor.click();
  anchor.remove();
}

export async function downloadQrSvg(
  item: QrItem,
): Promise<void> {
  const svg =
    await generateQrSvg(
      item,
    );

  downloadBlob(
    svg,
    `${item.name}.svg`,
    "image/svg+xml;charset=utf-8",
  );
}

export async function copyQrLink(
  item: QrItem,
): Promise<void> {
  await navigator.clipboard.writeText(
    item.url,
  );
}

export async function shareQrLink(
  item: QrItem,
): Promise<"shared" | "copied"> {
  if (navigator.share) {
    await navigator.share({
      title: item.name,
      text:
        "Open this SmartTap QR destination",
      url: item.url,
    });

    return "shared";
  }

  await navigator.clipboard.writeText(
    item.url,
  );

  return "copied";
}

export function exportQrCsv(
  items: QrItem[],
): void {
  const rows = [
    [
      "Name",
      "URL",
      "Owner",
      "Category",
      "Status",
      "Scans",
      "Today Scans",
      "Last Scan",
      "Created At",
    ],
    ...items.map(
      (item) => [
        item.name,
        item.url,
        item.owner,
        item.category,
        item.status,
        String(
          item.scans,
        ),
        String(
          item.todayScans,
        ),
        item.lastScan,
        item.createdAt,
      ],
    ),
  ];

  const csv = rows
    .map((row) =>
      row
        .map((cell) =>
          `"${String(cell).replace(
            /"/g,
            '""',
          )}"`,
        )
        .join(","),
    )
    .join("\n");

  downloadBlob(
    csv,
    "smarttap-qr-codes.csv",
    "text/csv;charset=utf-8",
  );
}