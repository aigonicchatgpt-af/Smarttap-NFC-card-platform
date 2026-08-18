import { authFetch } from "../auth/authApi";

export type BackendAppointment = {
  id: number;
  card_id: number;
  lead_id: number | null;

  full_name: string;
  email: string | null;
  phone: string | null;

  meeting_date: string;
  meeting_time: string;

  purpose: string | null;
  status: string;

  created_at: string;
};

export type CreateAppointmentPayload = {
  card_id: number;
  lead_id?: number | null;

  full_name: string;
  email?: string | null;
  phone?: string | null;

  meeting_date: string;
  meeting_time: string;

  purpose?: string | null;
};

export type UpdateAppointmentPayload = {
  full_name?: string;
  email?: string | null;
  phone?: string | null;

  meeting_date?: string;
  meeting_time?: string;

  purpose?: string | null;
  status?: string;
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
      "Unable to read appointment API response.",
    );
  }
}

function throwAppointmentError(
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

export async function getAppointments():
Promise<BackendAppointment[]> {
  const response =
    await authFetch(
      "/appointments/",
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendAppointment[] | ApiError
    >(response);

  if (!response.ok) {
    throwAppointmentError(
      data as ApiError,
      "Unable to load appointments.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid appointment list response.",
    );
  }

  return data;
}

/* =========================================================
   GET ONE
========================================================= */

export async function getAppointmentById(
  appointmentId: number,
): Promise<BackendAppointment> {
  const response =
    await authFetch(
      `/appointments/${appointmentId}`,
      {
        method: "GET",
      },
    );

  const data =
    await readJson<
      BackendAppointment & ApiError
    >(response);

  if (!response.ok) {
    throwAppointmentError(
      data,
      "Unable to load appointment.",
    );
  }

  return data;
}

/* =========================================================
   CREATE
========================================================= */

export async function createAppointment(
  payload: CreateAppointmentPayload,
): Promise<BackendAppointment> {
  const response =
    await authFetch(
      "/appointments/",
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
      BackendAppointment & ApiError
    >(response);

  if (!response.ok) {
    throwAppointmentError(
      data,
      "Unable to create appointment.",
    );
  }

  return data;
}

/* =========================================================
   UPDATE
========================================================= */

export async function updateAppointment(
  appointmentId: number,
  payload: UpdateAppointmentPayload,
): Promise<BackendAppointment> {
  const response =
    await authFetch(
      `/appointments/${appointmentId}`,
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
      BackendAppointment & ApiError
    >(response);

  if (!response.ok) {
    throwAppointmentError(
      data,
      "Unable to update appointment.",
    );
  }

  return data;
}

/* =========================================================
   DELETE
========================================================= */

export async function deleteAppointment(
  appointmentId: number,
): Promise<void> {
  const response =
    await authFetch(
      `/appointments/${appointmentId}`,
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

    throwAppointmentError(
      data,
      "Unable to delete appointment.",
    );
  }
}