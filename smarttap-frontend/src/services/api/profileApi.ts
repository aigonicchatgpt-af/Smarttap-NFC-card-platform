import { authFetch } from "../auth/authApi";

export type Profile = {
  id: number;
  user_id: number;
  company_id: number;
  full_name: string;
  designation?: string | null;
  department?: string | null;
  bio?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  profile_image?: string | null;
  cover_image?: string | null;
  slug: string;
  whatsapp?: string | null;
  linkedin?: string | null;
  github?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  twitter?: string | null;
  youtube?: string | null;
  map_url?: string | null;
  qr_code?: string | null;
  nfc_uid?: string | null;
};

export type ProfileCreatePayload = {
  full_name: string;
  designation?: string | null;
  department?: string | null;
  bio?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  profile_image?: string | null;
  cover_image?: string | null;
  slug: string;
  whatsapp?: string | null;
  linkedin?: string | null;
  github?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  twitter?: string | null;
  youtube?: string | null;
  map_url?: string | null;
  qr_code?: string | null;
  nfc_uid?: string | null;
  company_id: number;
};

export type ProfileUpdatePayload = Partial<ProfileCreatePayload>;

type ApiError = { detail?: string; message?: string };

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new Error("Unable to read SmartTap profile response.", { cause: error });
  }
}

export async function getMyProfile(): Promise<Profile | null> {
  const response = await authFetch("/profile/me", { method: "GET" });

  if (response.status === 404) {
    return null;
  }

  const data = await readJson<Profile & ApiError>(response);

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Unable to load profile.");
  }

  return data;
}

export async function createProfile(payload: ProfileCreatePayload): Promise<Profile> {
  const response = await authFetch("/profile/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await readJson<Profile & ApiError>(response);

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Unable to create profile.");
  }

  return data;
}

export async function updateProfile(payload: ProfileUpdatePayload): Promise<Profile> {
  const response = await authFetch("/profile/", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await readJson<Profile & ApiError>(response);

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Unable to update profile.");
  }

  return data;
}
