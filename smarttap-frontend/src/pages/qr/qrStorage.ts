import { DEFAULT_QR_CODES } from "./mockQrData";
import type { QrItem } from "./qrTypes";

const STORAGE_KEY =
  "smarttap.qr.codes.v1";

export function readQrCodes(): QrItem[] {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_QR_CODES),
      );

      return DEFAULT_QR_CODES;
    }

    const parsed: unknown =
      JSON.parse(raw);

    return Array.isArray(parsed)
      ? (parsed as QrItem[])
      : DEFAULT_QR_CODES;
  } catch {
    return DEFAULT_QR_CODES;
  }
}

export function writeQrCodes(
  items: QrItem[],
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items),
  );
}

export function resetQrCodes(): QrItem[] {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(DEFAULT_QR_CODES),
  );

  return DEFAULT_QR_CODES;
}

export function clearQrCodes(): void {
  localStorage.removeItem(
    STORAGE_KEY,
  );
}

export function createQrId(
  prefix = "qr",
): string {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function addQrCode(
  item: QrItem,
): QrItem[] {
  const current = readQrCodes();
  const next = [item, ...current];

  writeQrCodes(next);

  return next;
}

export function updateQrCode(
  itemId: string,
  updater: (
    item: QrItem,
  ) => QrItem,
): QrItem[] {
  const current =
    readQrCodes();

  const next = current.map(
    (item) =>
      item.id === itemId
        ? updater(item)
        : item,
  );

  writeQrCodes(next);

  return next;
}

export function deleteQrCode(
  itemId: string,
): QrItem[] {
  const current =
    readQrCodes();

  const next = current.filter(
    (item) =>
      item.id !== itemId,
  );

  writeQrCodes(next);

  return next;
}

export function findQrCode(
  itemId: string,
): QrItem | undefined {
  return readQrCodes().find(
    (item) =>
      item.id === itemId,
  );
}