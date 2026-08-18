import { authFetch } from "../auth/authApi";

/* =========================================================
   TYPES
========================================================= */

export type BackendNotification = {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
};

export type CreateNotificationPayload = {
  user_id: number;
  title: string;
  message: string;
  type?: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};

/* =========================================================
   SAFE JSON READER
========================================================= */

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (error) {
    console.error(
      "Unable to parse notification API response:",
      error,
    );

    throw new Error(
      "Unable to read notification API response.",
    );
  }
}

/* =========================================================
   ERROR HELPER
========================================================= */

function throwNotificationError(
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
   GET ALL NOTIFICATIONS
   GET /notifications/
========================================================= */

export async function getNotifications():
  Promise<BackendNotification[]> {

  const response = await authFetch(
    "/notifications/",
    {
      method: "GET",
    },
  );

  const data = await readJson<
    BackendNotification[] | ApiError
  >(response);

  console.log(
    "Get notifications status:",
    response.status,
  );

  console.log(
    "Get notifications response:",
    data,
  );

  if (!response.ok) {
    throwNotificationError(
      data as ApiError,
      "Unable to load notifications.",
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid notifications response received from backend.",
    );
  }

  return data;
}

/* =========================================================
   GET SINGLE NOTIFICATION
   GET /notifications/{id}
========================================================= */

export async function getNotificationById(
  notificationId: number,
): Promise<BackendNotification> {

  const response = await authFetch(
    `/notifications/${notificationId}`,
    {
      method: "GET",
    },
  );

  const data = await readJson<
    BackendNotification & ApiError
  >(response);

  if (!response.ok) {
    throwNotificationError(
      data,
      "Unable to load notification.",
    );
  }

  return data;
}

/* =========================================================
   CREATE NOTIFICATION
   POST /notifications/
========================================================= */

export async function createNotification(
  payload: CreateNotificationPayload,
): Promise<BackendNotification> {

  const response = await authFetch(
    "/notifications/",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(payload),
    },
  );

  const data = await readJson<
    BackendNotification & ApiError
  >(response);

  console.log(
    "Create notification status:",
    response.status,
  );

  console.log(
    "Create notification response:",
    data,
  );

  if (!response.ok) {
    throwNotificationError(
      data,
      "Unable to create notification.",
    );
  }

  return data;
}

/* =========================================================
   MARK AS READ
   PUT /notifications/{id}/read
========================================================= */

export async function markNotificationAsRead(
  notificationId: number,
): Promise<BackendNotification> {

  const response = await authFetch(
    `/notifications/${notificationId}/read`,
    {
      method: "PUT",
    },
  );

  const data = await readJson<
    BackendNotification & ApiError
  >(response);

  if (!response.ok) {
    throwNotificationError(
      data,
      "Unable to mark notification as read.",
    );
  }

  return data;
}

/* =========================================================
   DELETE NOTIFICATION
   DELETE /notifications/{id}
========================================================= */

export async function deleteNotification(
  notificationId: number,
): Promise<void> {

  const response = await authFetch(
    `/notifications/${notificationId}`,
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

    throwNotificationError(
      data,
      "Unable to delete notification.",
    );
  }
}