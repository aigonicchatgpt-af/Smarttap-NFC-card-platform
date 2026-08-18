import { authFetch } from "../auth/authApi";

/* =========================================================
   CURRENT USER TYPE
========================================================= */

export type CurrentUser = {
  id?: number | string;

  full_name: string;

  email: string;

  role?: string;

  is_active?: boolean;

  company_id?: number | string | null;

  created_at?: string;

  updated_at?: string;
};

/* =========================================================
   API RESPONSE TYPE
========================================================= */

type CurrentUserApiResponse = {
  success?: boolean;

  data?: CurrentUser;

  detail?: string;

  message?: string;
};

/* =========================================================
   GET CURRENT LOGGED-IN USER
========================================================= */

export async function getCurrentUser(): Promise<CurrentUser> {
  const response = await authFetch(
    "/users/me",
    {
      method: "GET",
    },
  );

  let result: CurrentUserApiResponse;

  try {
    result =
      (await response.json()) as CurrentUserApiResponse;
  } catch (error) {
    console.error(
      "Unable to parse current user response:",
      error,
    );

    throw new Error(
      "Unable to read user information from SmartTap server.",
      {
        cause: error,
      },
    );
  }

  /* =======================================================
     HANDLE ERROR RESPONSE
  ======================================================= */

  if (!response.ok) {
    throw new Error(
      result.detail ||
        result.message ||
        "Unable to load your SmartTap profile.",
    );
  }

  /* =======================================================
     EXTRACT USER FROM BACKEND RESPONSE
  ======================================================= */

  const user =
    result.data ??
    (result as unknown as CurrentUser);

  /* =======================================================
     VALIDATE USER DATA
  ======================================================= */

  if (
    !user ||
    typeof user !== "object" ||
    !user.email
  ) {
    console.error(
      "Invalid /users/me response:",
      result,
    );

    throw new Error(
      "Logged-in user information was not returned correctly.",
    );
  }

  /* =======================================================
     RETURN CURRENT USER
  ======================================================= */

  return user;
}