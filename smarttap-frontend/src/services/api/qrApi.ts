import { authFetch } from "../auth/authApi";

export type BackendQr = {
  id: number;
  card_id: number;
  card_name: string;
  slug: string;
  qr_image: string | null;
  qr_url: string | null;
  is_active: boolean;
  is_public: boolean;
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
  } catch {
    throw new Error(
      "Unable to read QR API response.",
    );
  }
}

function throwQrError(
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
   GET ALL QR
========================================================= */

export async function getQrCodes():
Promise<BackendQr[]> {
  const response =
    await authFetch(
      "/smarttap/qr/",
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendQr[] | ApiError
    >(response);

  if (!response.ok) {
    throwQrError(
      data as ApiError,
      "Unable to load QR codes.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid QR response.",
    );
  }

  return data;
}


/* =========================================================
   GET ONE QR BY CARD
========================================================= */

export async function getQrByCard(
  cardId: number,
): Promise<BackendQr> {
  const response =
    await authFetch(
      `/smarttap/qr/card/${cardId}`,
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendQr & ApiError
    >(response);

  if (!response.ok) {
    throwQrError(
      data,
      "Unable to load QR code.",
    );
  }

  return data;
}


/* =========================================================
   GENERATE / REGENERATE QR
========================================================= */

export async function regenerateQr(
  cardId: number,
): Promise<BackendQr> {
  const response =
    await authFetch(
      `/smarttap/qr/${cardId}`,
      {
        method: "POST",
      },
    );

  const data =
    await readJson<
      BackendQr & ApiError
    >(response);

  if (!response.ok) {
    throwQrError(
      data,
      "Unable to generate QR code.",
    );
  }

  return data;
}