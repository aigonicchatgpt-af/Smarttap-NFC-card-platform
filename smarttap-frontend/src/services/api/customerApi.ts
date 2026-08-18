import { authFetch } from "../auth/authApi";

/* =========================================================
   TYPES
========================================================= */

export type BackendCustomer = {
  id: number;

  company_id: number;
  lead_id: number | null;
  appointment_id: number | null;

  full_name: string;
  email: string | null;
  phone: string | null;
  company: string | null;

  customer_type: string;
  status: string;
  source: string;

  notes: string | null;

  created_at: string;
  updated_at: string;
};

export type CreateCustomerPayload = {
  company_id: number;

  lead_id?: number | null;
  appointment_id?: number | null;

  full_name: string;

  email?: string;
  phone?: string;
  company?: string;

  customer_type?: string;
  status?: string;
  source?: string;

  notes?: string;
};

export type UpdateCustomerPayload = {
  full_name?: string;

  email?: string;
  phone?: string;
  company?: string;

  customer_type?: string;
  status?: string;
  source?: string;

  notes?: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};


/* =========================================================
   READ JSON
========================================================= */

async function readJson<T>(
  response: Response
): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new Error(
      "Unable to read customer response."
    );
  }
}


/* =========================================================
   ERROR HANDLER
========================================================= */

function throwCustomerError(
  data: ApiError,
  fallback: string
): never {
  throw new Error(
    data.detail ||
      data.message ||
      fallback
  );
}


/* =========================================================
   GET ALL CUSTOMERS
========================================================= */

export async function getCustomers():
Promise<BackendCustomer[]> {

  const response = await authFetch(
    "/customers/",
    {
      method: "GET",
    }
  );

  const data = await readJson<
    BackendCustomer[] | ApiError
  >(response);

  if (!response.ok) {
    throwCustomerError(
      data as ApiError,
      "Unable to load customers."
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "Invalid customers response."
    );
  }

  return data;
}


/* =========================================================
   GET ONE CUSTOMER
========================================================= */

export async function getCustomer(
  customerId: number
): Promise<BackendCustomer> {

  const response = await authFetch(
    `/customers/${customerId}`,
    {
      method: "GET",
    }
  );

  const data = await readJson<
    BackendCustomer & ApiError
  >(response);

  if (!response.ok) {
    throwCustomerError(
      data,
      "Unable to load customer."
    );
  }

  return data;
}


/* =========================================================
   CREATE CUSTOMER
========================================================= */

export async function createCustomer(
  payload: CreateCustomerPayload
): Promise<BackendCustomer> {

  const response = await authFetch(
    "/customers/",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(payload),
    }
  );

  const data = await readJson<
    BackendCustomer & ApiError
  >(response);

  if (!response.ok) {
    throwCustomerError(
      data,
      "Unable to create customer."
    );
  }

  return data;
}


/* =========================================================
   UPDATE CUSTOMER
========================================================= */

export async function updateCustomer(
  customerId: number,
  payload: UpdateCustomerPayload
): Promise<BackendCustomer> {

  const response = await authFetch(
    `/customers/${customerId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(payload),
    }
  );

  const data = await readJson<
    BackendCustomer & ApiError
  >(response);

  if (!response.ok) {
    throwCustomerError(
      data,
      "Unable to update customer."
    );
  }

  return data;
}


/* =========================================================
   DELETE CUSTOMER
========================================================= */

export async function deleteCustomer(
  customerId: number
): Promise<void> {

  const response = await authFetch(
    `/customers/${customerId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {

    const data =
      await readJson<ApiError>(
        response
      );

    throwCustomerError(
      data,
      "Unable to delete customer."
    );
  }
}