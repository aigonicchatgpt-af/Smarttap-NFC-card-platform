import { authFetch } from "../auth/authApi";

/* =========================================================
   TYPES
========================================================= */

export type BackendLead = {
  id: number;
  card_id: number;
  full_name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  message: string | null;
  status: string;
  created_at: string;
};

export type CreateLeadPayload = {
  card_id: number;
  name: string;
  email: string;
  phone: string;
  company?: string;
  message?: string;
};

export type UpdateLeadPayload = {
  full_name?: string;
  email?: string;
  phone?: string;
  company?: string;
  message?: string;
  status?: string;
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
    console.error(
      "Unable to parse lead API response:",
      error,
    );

    throw new Error(
      "Unable to read lead API response.",
    );
  }
}

/* =========================================================
   ERROR HELPER
========================================================= */

function throwLeadError(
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
   CREATE LEAD
   POST /leads/
========================================================= */

export async function createLead(
  payload: CreateLeadPayload,
): Promise<BackendLead> {
  console.log(
    "Creating lead:",
    payload,
  );

  const response = await authFetch(
    "/leads/",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(
        payload,
      ),
    },
  );

  const data = await readJson<
    BackendLead & ApiError
  >(response);

  console.log(
    "Create lead status:",
    response.status,
  );

  console.log(
    "Create lead response:",
    data,
  );

  if (!response.ok) {
    throwLeadError(
      data,
      "Unable to create lead.",
    );
  }

  return data;
}

/* =========================================================
   GET ALL LEADS
   GET /leads/
========================================================= */

export async function getLeads():
Promise<BackendLead[]> {
  const response = await authFetch(
    "/leads/",
    {
      method: "GET",
    },
  );

  const data = await readJson<
    BackendLead[] | ApiError
  >(response);

  console.log(
    "Get leads status:",
    response.status,
  );

  console.log(
    "Get leads response:",
    data,
  );

  if (!response.ok) {
    throwLeadError(
      data as ApiError,
      "Unable to load leads.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid leads response received from backend.",
    );
  }

  return data;
}

/* =========================================================
   GET SINGLE LEAD
   GET /leads/{leadId}
========================================================= */

export async function getLeadById(
  leadId: number,
): Promise<BackendLead> {
  const response = await authFetch(
    `/leads/${leadId}`,
    {
      method: "GET",
    },
  );

  const data = await readJson<
    BackendLead & ApiError
  >(response);

  if (!response.ok) {
    throwLeadError(
      data,
      "Unable to load lead.",
    );
  }

  return data;
}

/* =========================================================
   UPDATE LEAD
   PUT /leads/{leadId}
========================================================= */

export async function updateLead(
  leadId: number,
  payload: UpdateLeadPayload,
): Promise<BackendLead> {
  const response = await authFetch(
    `/leads/${leadId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(
        payload,
      ),
    },
  );

  const data = await readJson<
    BackendLead & ApiError
  >(response);

  if (!response.ok) {
    throwLeadError(
      data,
      "Unable to update lead.",
    );
  }

  return data;
}

/* =========================================================
   DELETE LEAD
   DELETE /leads/{leadId}
========================================================= */

export async function deleteLead(
  leadId: number,
): Promise<void> {
  const response = await authFetch(
    `/leads/${leadId}`,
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

    throwLeadError(
      data,
      "Unable to delete lead.",
    );
  }
}