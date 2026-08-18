import { authFetch } from "../auth/authApi";

/* =========================================================
   TYPES
========================================================= */

export type BackendFollowUp = {
  id: number;
  customer_id: number;

  followup_date: string;
  followup_time: string;

  priority: string;
  status: string;

  assigned_to: string | null;
  remarks: string | null;

  created_at: string;
};

export type CreateFollowUpPayload = {
  customer_id: number;

  followup_date: string;
  followup_time: string;

  priority?: string;
  status?: string;

  assigned_to?: string | null;
  remarks?: string | null;
};

export type UpdateFollowUpPayload = {
  followup_date?: string;
  followup_time?: string;

  priority?: string;
  status?: string;

  assigned_to?: string | null;
  remarks?: string | null;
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
    return (await response.json()) as T;
  } catch {
    throw new Error(
      "Unable to read follow-up API response.",
    );
  }
}

/* =========================================================
   ERROR HANDLER
========================================================= */

function throwFollowUpError(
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
   GET ALL
========================================================= */

export async function getFollowUps():
Promise<BackendFollowUp[]> {
  const response =
    await authFetch(
      "/follow-ups/",
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendFollowUp[] | ApiError
    >(response);

  if (!response.ok) {
    throwFollowUpError(
      data as ApiError,
      "Unable to load follow-ups.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid follow-up list response.",
    );
  }

  return data;
}

/* =========================================================
   GET ONE
========================================================= */

export async function getFollowUpById(
  followUpId: number,
): Promise<BackendFollowUp> {
  const response =
    await authFetch(
      `/follow-ups/${followUpId}`,
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendFollowUp & ApiError
    >(response);

  if (!response.ok) {
    throwFollowUpError(
      data,
      "Unable to load follow-up.",
    );
  }

  return data;
}

/* =========================================================
   CREATE
========================================================= */

export async function createFollowUp(
  payload: CreateFollowUpPayload,
): Promise<BackendFollowUp> {
  const response =
    await authFetch(
      "/follow-ups/",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(payload),
      },
    );

  const data =
    await readJson<
      BackendFollowUp & ApiError
    >(response);

  if (!response.ok) {
    throwFollowUpError(
      data,
      "Unable to create follow-up.",
    );
  }

  return data;
}

/* =========================================================
   UPDATE
========================================================= */

export async function updateFollowUp(
  followUpId: number,
  payload: UpdateFollowUpPayload,
): Promise<BackendFollowUp> {
  const response =
    await authFetch(
      `/follow-ups/${followUpId}`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(payload),
      },
    );

  const data =
    await readJson<
      BackendFollowUp & ApiError
    >(response);

  if (!response.ok) {
    throwFollowUpError(
      data,
      "Unable to update follow-up.",
    );
  }

  return data;
}

/* =========================================================
   DELETE
========================================================= */

export async function deleteFollowUp(
  followUpId: number,
): Promise<void> {
  const response =
    await authFetch(
      `/follow-ups/${followUpId}`,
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

    throwFollowUpError(
      data,
      "Unable to delete follow-up.",
    );
  }
}