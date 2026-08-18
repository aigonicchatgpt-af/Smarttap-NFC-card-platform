const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const API_URL = API_BASE_URL;

/* =========================================================
   TOKEN HELPERS
========================================================= */

export const getAccessToken = (): string | null => {
  return localStorage.getItem("access_token");
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem("refresh_token");
};

export const saveTokens = (
  accessToken: string,
  refreshToken?: string
) => {
  localStorage.setItem("access_token", accessToken);

  if (refreshToken) {
    localStorage.setItem("refresh_token", refreshToken);
  }
};

export const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};


/* =========================================================
   API REQUEST
========================================================= */

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();

  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  /* =======================================================
     HANDLE UNAUTHORIZED
  ======================================================= */

  if (response.status === 401) {
    clearTokens();

    // Login page-ku redirect
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }

    throw new Error("Session expired. Please login again.");
  }

  /* =======================================================
     HANDLE EMPTY RESPONSE
  ======================================================= */

  if (response.status === 204) {
    return undefined as T;
  }

  /* =======================================================
     PARSE RESPONSE
  ======================================================= */

  const contentType =
    response.headers.get("content-type");

  let data: unknown;

  if (contentType?.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  /* =======================================================
     HANDLE API ERRORS
  ======================================================= */

  if (!response.ok) {
    let message = "Something went wrong.";

    if (
      typeof data === "object" &&
      data !== null &&
      "detail" in data
    ) {
      const detail = (
        data as {
          detail?: string;
        }
      ).detail;

      if (detail) {
        message = detail;
      }
    } else if (typeof data === "string" && data) {
      message = data;
    }

    throw new Error(message);
  }

  return data as T;
}


/* =========================================================
   GET
========================================================= */

export function apiGet<T>(
  endpoint: string
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "GET",
  });
}


/* =========================================================
   POST
========================================================= */

export function apiPost<T>(
  endpoint: string,
  body?: unknown
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "POST",
    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });
}


/* =========================================================
   PUT
========================================================= */

export function apiPut<T>(
  endpoint: string,
  body?: unknown
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "PUT",
    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });
}


/* =========================================================
   PATCH
========================================================= */

export function apiPatch<T>(
  endpoint: string,
  body?: unknown
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "PATCH",
    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });
}


/* =========================================================
   DELETE
========================================================= */

export function apiDelete<T>(
  endpoint: string
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "DELETE",
  });
}