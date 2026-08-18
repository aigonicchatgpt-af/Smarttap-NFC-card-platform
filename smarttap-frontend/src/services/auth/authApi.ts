// src/services/auth/authApi.ts

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


/* =========================================================
   TYPES
========================================================= */

export type LoginRequest = {
  email: string;
  password: string;
};


export type LoginResponse = {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user?: unknown;
};


export type RegisterRequest = {
  name?: string;
  full_name?: string;
  email: string;
  password: string;
};


export type ForgotPasswordRequest = {
  email: string;
};


export type VerifyOtpRequest = {
  email: string;
  otp: string;
};


export type ResetPasswordRequest = {
  email: string;
  otp?: string;
  new_password: string;
};


type RefreshTokenResponse = {
  access_token: string;
  token_type?: string;
};


type ApiErrorResponse = {
  detail?:
    | string
    | Array<{
        loc?: Array<
          string | number
        >;

        msg?: string;

        type?: string;
      }>;

  message?: string;
};


/* =========================================================
   ERROR MESSAGE HELPER
========================================================= */

function getErrorMessage(
  data: unknown,
  fallback: string,
): string {
  if (
    !data ||
    typeof data !== "object"
  ) {
    return fallback;
  }

  const errorData =
    data as ApiErrorResponse;

  if (
    typeof errorData.detail ===
    "string"
  ) {
    return errorData.detail;
  }

  if (
    Array.isArray(
      errorData.detail,
    )
  ) {
    const messages =
      errorData.detail
        .map(
          (item) =>
            item.msg,
        )
        .filter(Boolean);

    if (
      messages.length > 0
    ) {
      return messages.join(
        ", ",
      );
    }
  }

  if (
    typeof errorData.message ===
    "string"
  ) {
    return errorData.message;
  }

  return fallback;
}


/* =========================================================
   SAFE JSON PARSER
========================================================= */

async function parseResponse(
  response: Response,
): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}


/* =========================================================
   LOGIN
   FastAPI OAuth2PasswordRequestForm
========================================================= */

export async function loginUser(
  payload: LoginRequest,
): Promise<LoginResponse> {
  const formData =
    new URLSearchParams();

  formData.append(
    "grant_type",
    "password",
  );

  formData.append(
    "username",
    payload.email
      .trim()
      .toLowerCase(),
  );

  formData.append(
    "password",
    payload.password,
  );

  formData.append(
    "scope",
    "",
  );

  formData.append(
    "client_id",
    "",
  );

  formData.append(
    "client_secret",
    "",
  );

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/auth/login`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",

          Accept:
            "application/json",
        },

        body:
          formData.toString(),
      },
    );
  } catch (error) {
    console.error(
      "SmartTap API connection error:",
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server. Please make sure the backend is running.",
      {
        cause: error,
      },
    );
  }

  const data =
    await parseResponse(
      response,
    );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        data,
        "Login failed. Please check your email and password.",
      ),
    );
  }

  const loginData =
    data as LoginResponse;

  if (
    !loginData.access_token
  ) {
    throw new Error(
      "Login succeeded but the server did not return an access token.",
    );
  }


  /* =======================================================
     SAVE TOKENS
  ======================================================= */

  localStorage.setItem(
    "access_token",
    loginData.access_token,
  );

  if (
    loginData.refresh_token
  ) {
    localStorage.setItem(
      "refresh_token",
      loginData.refresh_token,
    );
  }

  localStorage.setItem(
    "token_type",
    loginData.token_type ||
      "bearer",
  );

  if (loginData.user) {
    localStorage.setItem(
      "user",
      JSON.stringify(
        loginData.user,
      ),
    );
  }

  return loginData;
}


/* =========================================================
   REGISTER
========================================================= */

export async function registerUser(
  payload: RegisterRequest,
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/auth/register`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body:
          JSON.stringify(
            payload,
          ),
      },
    );
  } catch (error) {
    console.error(
      "Register API connection error:",
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }

  const data =
    await parseResponse(
      response,
    );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        data,
        "Registration failed.",
      ),
    );
  }

  return data;
}


/* =========================================================
   FORGOT PASSWORD
========================================================= */

export async function forgotPassword(
  payload:
    ForgotPasswordRequest,
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/auth/forgot-password`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body:
          JSON.stringify(
            payload,
          ),
      },
    );
  } catch (error) {
    console.error(
      "Forgot password API error:",
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }

  const data =
    await parseResponse(
      response,
    );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        data,
        "Unable to send password reset OTP.",
      ),
    );
  }

  return data;
}


/* =========================================================
   VERIFY OTP
========================================================= */

export async function verifyOtp(
  payload: VerifyOtpRequest,
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/auth/verify-otp`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body:
          JSON.stringify(
            payload,
          ),
      },
    );
  } catch (error) {
    console.error(
      "OTP verification API error:",
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }

  const data =
    await parseResponse(
      response,
    );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        data,
        "OTP verification failed.",
      ),
    );
  }

  return data;
}


/* =========================================================
   RESET PASSWORD
========================================================= */

export async function resetPassword(
  payload:
    ResetPasswordRequest,
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/auth/reset-password`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Accept:
            "application/json",
        },

        body:
          JSON.stringify(
            payload,
          ),
      },
    );
  } catch (error) {
    console.error(
      "Reset password API error:",
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }

  const data =
    await parseResponse(
      response,
    );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        data,
        "Password reset failed.",
      ),
    );
  }

  return data;
}


/* =========================================================
   LOGOUT
========================================================= */

export function logoutUser():
void {
  localStorage.removeItem(
    "access_token",
  );

  localStorage.removeItem(
    "refresh_token",
  );

  localStorage.removeItem(
    "token_type",
  );

  localStorage.removeItem(
    "user",
  );
}


/* =========================================================
   GET ACCESS TOKEN
========================================================= */

export function getAccessToken():
  | string
  | null {
  return localStorage.getItem(
    "access_token",
  );
}


/* =========================================================
   GET REFRESH TOKEN
========================================================= */

export function getRefreshToken():
  | string
  | null {
  return localStorage.getItem(
    "refresh_token",
  );
}


/* =========================================================
   CHECK LOGIN STATUS
========================================================= */

export function isAuthenticated():
boolean {
  return Boolean(
    getAccessToken(),
  );
}


/* =========================================================
   AUTH HEADER
========================================================= */

export function getAuthHeaders():
HeadersInit {
  const token =
    getAccessToken();

  if (!token) {
    return {
      "Content-Type":
        "application/json",

      Accept:
        "application/json",
    };
  }

  return {
    "Content-Type":
      "application/json",

    Accept:
      "application/json",

    Authorization:
      `Bearer ${token}`,
  };
}


/* =========================================================
   REFRESH TOKEN REQUEST
========================================================= */

let refreshPromise:
  Promise<string | null> |
  null = null;


async function refreshAccessToken():
Promise<string | null> {
  const refreshToken =
    getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const response =
      await fetch(
        `${API_URL}/auth/refresh`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Accept:
              "application/json",
          },

          body:
            JSON.stringify({
              refresh_token:
                refreshToken,
            }),
        },
      );

    if (!response.ok) {
      console.warn(
        "Refresh token was rejected by the server.",
      );

      return null;
    }

    const data =
      (await response.json()) as
        RefreshTokenResponse;

    if (
      !data.access_token
    ) {
      console.warn(
        "Refresh succeeded but no access token was returned.",
      );

      return null;
    }

    localStorage.setItem(
      "access_token",
      data.access_token,
    );

    localStorage.setItem(
      "token_type",
      data.token_type ||
        "bearer",
    );

    return data.access_token;
  } catch (error) {
    console.error(
      "Refresh token request failed:",
      error,
    );

    return null;
  }
}


/* =========================================================
   SINGLE SHARED REFRESH REQUEST
========================================================= */

async function getRefreshedAccessToken():
Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise =
      refreshAccessToken()
        .finally(
          () => {
            refreshPromise =
              null;
          },
        );
  }

  return refreshPromise;
}


/* =========================================================
   REDIRECT TO LOGIN
========================================================= */

function redirectToLogin():
void {
  logoutUser();

  if (
    window.location.pathname !==
    "/login"
  ) {
    window.location.href =
      "/login";
  }
}


/* =========================================================
   BUILD REQUEST HEADERS
========================================================= */

function buildRequestHeaders(
  options: RequestInit,
  accessToken:
    | string
    | null,
): Headers {
  const headers =
    new Headers(
      options.headers,
    );

  if (
    !headers.has(
      "Accept",
    )
  ) {
    headers.set(
      "Accept",
      "application/json",
    );
  }

  if (
    options.body &&
    !(
      options.body
        instanceof FormData
    ) &&
    !headers.has(
      "Content-Type",
    )
  ) {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  if (accessToken) {
    headers.set(
      "Authorization",
      `Bearer ${accessToken}`,
    );
  }

  return headers;
}


/* =========================================================
   AUTHENTICATED FETCH
   ACCESS TOKEN + AUTO REFRESH + RETRY
========================================================= */

export async function authFetch(
  endpoint: string,
  options:
    RequestInit = {},
): Promise<Response> {

  /* =======================================================
     FIRST REQUEST
  ======================================================= */

  const accessToken =
    getAccessToken();

  const headers =
    buildRequestHeaders(
      options,
      accessToken,
    );

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}${endpoint}`,
      {
        ...options,
        headers,
      },
    );
  } catch (error) {
    console.error(
      `SmartTap request failed: ${endpoint}`,
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }


  /* =======================================================
     REQUEST SUCCESS / NON-AUTH ERROR
  ======================================================= */

  if (
    response.status !== 401
  ) {
    return response;
  }


  /* =======================================================
     ACCESS TOKEN EXPIRED
     TRY REFRESH TOKEN
  ======================================================= */

  console.warn(
    "Access token expired. Trying refresh token...",
  );

  const newAccessToken =
    await getRefreshedAccessToken();


  /* =======================================================
     REFRESH TOKEN FAILED
  ======================================================= */

  if (!newAccessToken) {
    console.warn(
      "Refresh token expired or invalid.",
    );

    redirectToLogin();

    return response;
  }


  /* =======================================================
     RETRY ORIGINAL REQUEST WITH NEW TOKEN
  ======================================================= */

  const retryHeaders =
    buildRequestHeaders(
      options,
      newAccessToken,
    );

  let retryResponse: Response;

  try {
    retryResponse =
      await fetch(
        `${API_URL}${endpoint}`,
        {
          ...options,
          headers:
            retryHeaders,
        },
      );
  } catch (error) {
    console.error(
      `SmartTap retry failed: ${endpoint}`,
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }


  /* =======================================================
     STILL 401 AFTER REFRESH
  ======================================================= */

  if (
    retryResponse.status === 401
  ) {
    console.warn(
      "Request still unauthorized after token refresh.",
    );

    redirectToLogin();
  }

  return retryResponse;
}