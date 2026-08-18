import { authFetch } from "../auth/authApi";


/* =========================================================
   TYPES
========================================================= */

export type SmartTapCard = {
  id: number;
  user_id: number;
  company_id: number;
  profile_id: number;

  card_name: string;
  slug: string;

  theme: string;

  primary_color: string;
  secondary_color: string;

  is_active: boolean;
  is_public: boolean;

  total_views: number;
  total_taps: number;
  total_shares: number;

  created_at: string;
  updated_at: string;
};


export type CreateCardPayload = {
  company_id: number;
  profile_id: number;

  card_name: string;
  slug: string;

  theme?: string;

  primary_color?: string;
  secondary_color?: string;

  is_public?: boolean;
};


export type UpdateCardPayload =
  Partial<
    Omit<
      CreateCardPayload,
      "company_id" | "profile_id"
    >
  > & {
    is_active?: boolean;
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
    throw new Error(
      "Unable to read SmartTap card response.",
      {
        cause: error,
      },
    );
  }
}


/* =========================================================
   ERROR HELPER
========================================================= */

function throwCardError(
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
   CREATE CARD
========================================================= */

export async function createSmartTapCard(
  payload: CreateCardPayload,
): Promise<SmartTapCard> {
  const response =
    await authFetch(
      "/smarttap/",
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
      SmartTapCard & ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data,
      "Unable to create SmartTap card.",
    );
  }

  return data;
}


/* =========================================================
   GET LATEST LOGGED-IN USER CARD
========================================================= */

export async function getMySmartTapCard():
Promise<SmartTapCard | null> {
  const response =
    await authFetch(
      "/smarttap/me",
      {
        method: "GET",
      },
    );

  if (
    response.status === 404
  ) {
    return null;
  }

  const data =
    await readJson<
      SmartTapCard & ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data,
      "Unable to load SmartTap card.",
    );
  }

  return data;
}


/* =========================================================
   GET ALL CARDS OF LOGGED-IN USER
========================================================= */

export async function getMySmartTapCards():
Promise<SmartTapCard[]> {
  const response =
    await authFetch(
      "/smarttap/me/cards",
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      SmartTapCard[] | ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data as ApiError,
      "Unable to load your SmartTap cards.",
    );
  }

  if (
    !Array.isArray(data)
  ) {
    throw new Error(
      "Invalid SmartTap card list received.",
    );
  }

  return data;
}


/* =========================================================
   GET CARD BY ID
========================================================= */

export async function getSmartTapCardById(
  cardId: number,
): Promise<SmartTapCard> {
  const response =
    await authFetch(
      `/smarttap/cards/${cardId}`,
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      SmartTapCard & ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data,
      "Unable to load SmartTap card.",
    );
  }

  return data;
}


/* =========================================================
   UPDATE CURRENT/LATEST CARD
========================================================= */

export async function updateSmartTapCard(
  payload: UpdateCardPayload,
): Promise<SmartTapCard> {
  const response =
    await authFetch(
      "/smarttap/",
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
      SmartTapCard & ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data,
      "Unable to update SmartTap card.",
    );
  }

  return data;
}


/* =========================================================
   UPDATE SPECIFIC CARD BY ID
========================================================= */

export async function updateSmartTapCardById(
  cardId: number,
  payload: UpdateCardPayload,
): Promise<SmartTapCard> {
  const response =
    await authFetch(
      `/smarttap/cards/${cardId}`,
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
      SmartTapCard & ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data,
      "Unable to update SmartTap card.",
    );
  }

  return data;
}


/* =========================================================
   TOGGLE SPECIFIC CARD STATUS
========================================================= */

export async function toggleSmartTapCardById(
  cardId: number,
): Promise<SmartTapCard> {
  const response =
    await authFetch(
      `/smarttap/cards/${cardId}/toggle`,
      {
        method: "PATCH",
      },
    );

  const data =
    await readJson<
      SmartTapCard & ApiError
    >(response);

  if (!response.ok) {
    throwCardError(
      data,
      "Unable to change SmartTap card status.",
    );
  }

  return data;
}


/* =========================================================
   DELETE / SOFT DELETE SPECIFIC CARD
========================================================= */

export async function deleteSmartTapCardById(
  cardId: number,
): Promise<void> {
  const response =
    await authFetch(
      `/smarttap/cards/${cardId}`,
      {
        method: "DELETE",
      },
    );

  if (!response.ok) {
    const data =
      await readJson<ApiError>(
        response,
      );

    throwCardError(
      data,
      "Unable to delete SmartTap card.",
    );
  }
}