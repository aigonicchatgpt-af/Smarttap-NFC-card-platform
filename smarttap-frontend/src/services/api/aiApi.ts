const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";

export type AiChatResponse = {
  success: boolean;
  answer: string;
  intent?: string;
  timestamp?: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};

function getAccessToken(): string | null {
  return localStorage.getItem("access_token");
}

export async function askAiGO(
  message: string,
): Promise<AiChatResponse> {
  const token = getAccessToken();

  if (!token) {
    throw new Error(
      "You are not logged in. Please login again.",
    );
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/ai/chat`,
      {
        method: "POST",

        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          message,
        }),
      },
    );
  } catch (error) {
    console.error(
      "AiGO connection error:",
      error,
    );

    throw new Error(
      "Unable to connect to AiGO server.",
    );
  }

  let data:
    | AiChatResponse
    | ApiError;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "AiGO returned an invalid response.",
    );
  }

  if (!response.ok) {
    const errorData = data as ApiError;

    throw new Error(
      errorData.detail ||
        errorData.message ||
        `AiGO request failed (${response.status}).`,
    );
  }

  const result =
    data as AiChatResponse;

  if (!result.answer?.trim()) {
    throw new Error(
      "AiGO returned an empty answer.",
    );
  }

  return result;
}