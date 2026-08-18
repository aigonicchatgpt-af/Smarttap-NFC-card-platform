import { authFetch } from "../auth/authApi";

export type Company = {
  id: number;
  company_name: string;
  email: string;
  phone: string;
  website?: string | null;
  address?: string | null;
  logo?: string | null;
};

export type CompanyPayload = {
  company_name: string;
  email: string;
  phone: string;
  website?: string | null;
  address?: string | null;
  logo?: string | null;
};

type ApiError = {
  detail?: string;
  message?: string;
};

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new Error("Unable to read SmartTap company response.", { cause: error });
  }
}

export async function getMyCompany(): Promise<Company | null> {
  const response = await authFetch("/companies/me", { method: "GET" });

  if (response.status === 404) {
    return null;
  }

  const data = await readJson<Company & ApiError>(response);

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Unable to load company.");
  }

  return data;
}

export async function createCompany(payload: CompanyPayload): Promise<Company> {
  const response = await authFetch("/companies/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await readJson<Company & ApiError>(response);

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Unable to create company.");
  }

  return data;
}

export async function updateCompany(payload: Partial<CompanyPayload>): Promise<Company> {
  const response = await authFetch("/companies/", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await readJson<Company & ApiError>(response);

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Unable to update company.");
  }

  return data;
}
