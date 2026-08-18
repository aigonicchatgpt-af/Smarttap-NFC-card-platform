import { authFetch } from "../auth/authApi";

/* =========================================================
   TYPES
========================================================= */

export type BackendNfc = {
  id: number;
  card_id: number;
  tag_uid: string;
  serial_number: string | null;
  is_active: boolean;
  created_at: string;
};

export type CreateNfcPayload = {
  card_id: number;
  tag_uid: string;
  serial_number?: string | null;
};

export type UpdateNfcPayload = {
  tag_uid?: string;
  serial_number?: string | null;
  is_active?: boolean;
};

export type NfcTapResponse = {
  success: boolean;
  card_id: number;
  card_name: string;
  slug: string;
  tag_uid: string;
  total_taps: number;
  redirect_path: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};

/* =========================================================
   SAFE JSON
========================================================= */

async function readJson<T>(
  response: Response,
): Promise<T> {
  try {
    return (
      await response.json()
    ) as T;
  } catch (error) {
    console.error(
      "Unable to parse NFC response:",
      error,
    );

    throw new Error(
      "Unable to read NFC API response.",
    );
  }
}

/* =========================================================
   ERROR HELPER
========================================================= */

function throwNfcError(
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
   GET ALL NFC TAGS

   GET /nfc/
========================================================= */

export async function getNfcTags():
Promise<BackendNfc[]> {
  const response =
    await authFetch(
      "/nfc/",
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendNfc[] | ApiError
    >(response);

  console.log(
    "GET NFC status:",
    response.status,
  );

  console.log(
    "GET NFC response:",
    data,
  );

  if (!response.ok) {
    throwNfcError(
      data as ApiError,
      "Unable to load NFC tags.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid NFC list response.",
    );
  }

  return data;
}

/* =========================================================
   GET NFC BY UID

   GET /nfc/{uid}
========================================================= */

export async function getNfcByUid(
  uid: string,
): Promise<BackendNfc> {
  const response =
    await authFetch(
      `/nfc/${encodeURIComponent(
        uid,
      )}`,
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendNfc & ApiError
    >(response);

  if (!response.ok) {
    throwNfcError(
      data,
      "Unable to load NFC tag.",
    );
  }

  return data;
}

/* =========================================================
   CREATE NFC

   POST /nfc/
========================================================= */

export async function createNfcTag(
  payload: CreateNfcPayload,
): Promise<BackendNfc> {
  console.log(
    "Creating NFC:",
    payload,
  );

  const response =
    await authFetch(
      "/nfc/",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload,
          ),
      },
    );

  const data =
    await readJson<
      BackendNfc & ApiError
    >(response);

  console.log(
    "CREATE NFC status:",
    response.status,
  );

  console.log(
    "CREATE NFC response:",
    data,
  );

  if (!response.ok) {
    throwNfcError(
      data,
      "Unable to register NFC tag.",
    );
  }

  return data;
}

/* =========================================================
   UPDATE NFC

   PUT /nfc/{uid}
========================================================= */

export async function updateNfcTag(
  uid: string,
  payload: UpdateNfcPayload,
): Promise<BackendNfc> {
  const response =
    await authFetch(
      `/nfc/${encodeURIComponent(
        uid,
      )}`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload,
          ),
      },
    );

  const data =
    await readJson<
      BackendNfc & ApiError
    >(response);

  if (!response.ok) {
    throwNfcError(
      data,
      "Unable to update NFC tag.",
    );
  }

  return data;
}

/* =========================================================
   TOGGLE NFC STATUS

   PATCH /nfc/{uid}/toggle
========================================================= */

export async function toggleNfcTag(
  uid: string,
): Promise<BackendNfc> {
  const response =
    await authFetch(
      `/nfc/${encodeURIComponent(
        uid,
      )}/toggle`,
      {
        method: "PATCH",
      },
    );

  const data =
    await readJson<
      BackendNfc & ApiError
    >(response);

  if (!response.ok) {
    throwNfcError(
      data,
      "Unable to change NFC status.",
    );
  }

  return data;
}

/* =========================================================
   DELETE NFC

   DELETE /nfc/{uid}
========================================================= */

export async function deleteNfcTag(
  uid: string,
): Promise<void> {
  const response =
    await authFetch(
      `/nfc/${encodeURIComponent(
        uid,
      )}`,
      {
        method: "DELETE",
      },
    );

  if (!response.ok) {
    let data: ApiError = {};

    try {
      data =
        await readJson<ApiError>(
          response,
        );
    } catch {
      data = {};
    }

    throwNfcError(
      data,
      "Unable to delete NFC tag.",
    );
  }
}

/* =========================================================
   PUBLIC NFC TAP

   GET /nfc/tap/{uid}

   No authFetch because physical NFC tap
   can happen without user login.
========================================================= */

export async function trackNfcTap(
  uid: string,
): Promise<NfcTapResponse> {
  const response =
    await fetch(
      `http://127.0.0.1:8000/nfc/tap/${encodeURIComponent(
        uid,
      )}`,
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      NfcTapResponse & ApiError
    >(response);

  if (!response.ok) {
    throwNfcError(
      data,
      "NFC card is unavailable.",
    );
  }

  return data;
}