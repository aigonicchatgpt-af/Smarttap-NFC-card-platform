const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://192.168.1.40:8000"
).replace(/\/+$/, "");


/* =========================================================
   PUBLIC SMARTTAP CARD TYPE
========================================================= */

export type PublicSmartTapCard = {
  card_id: number;
  card_name: string;
  slug: string;
  theme: string;

  primary_color: string;
  secondary_color: string;

  total_views: number;
  total_taps: number;
  total_shares: number;

  full_name: string | null;
  designation: string | null;
  department: string | null;

  phone: string | null;
  email: string | null;
  website: string | null;

  bio: string | null;
  address: string | null;

  profile_image: string | null;
  cover_image: string | null;

  whatsapp: string | null;
  linkedin: string | null;
  github: string | null;
  instagram: string | null;
  facebook: string | null;
  twitter: string | null;
  youtube: string | null;

  map_url: string | null;

  company_name: string | null;
  company_logo: string | null;
  company_email: string | null;
  company_phone: string | null;
  company_website: string | null;
  company_address: string | null;

  qr_image: string | null;
  qr_url: string | null;
};


/* =========================================================
   API ERROR
========================================================= */

type ApiError = {
  detail?: string;
  message?: string;
};


/* =========================================================
   NORMALIZE BACKEND FILE URL
========================================================= */

function normalizeBackendFileUrl(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  // Already absolute URL
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  // Windows path:
  // uploads\qr\card.png
  // ->
  // uploads/qr/card.png

  const normalizedPath =
    trimmed.replace(/\\/g, "/");

  const path = normalizedPath.startsWith("/")
    ? normalizedPath
    : `/${normalizedPath}`;

  return `${API_URL}${path}`;
}


/* =========================================================
   GET PUBLIC SMARTTAP CARD
========================================================= */

export async function getPublicSmartTapCard(
  slug: string,
): Promise<PublicSmartTapCard> {
  const cleanSlug = slug.trim();

  if (!cleanSlug) {
    throw new Error(
      "Invalid SmartTap profile link.",
    );
  }

  const endpoint =
    `${API_URL}/smarttap/public/` +
    encodeURIComponent(cleanSlug);

  console.log(
    "Loading public SmartTap card:",
    endpoint,
  );

  let response: Response;

  try {
    response = await fetch(endpoint, {
      method: "GET",

      headers: {
        Accept: "application/json",
      },
    });
  } catch (error) {
    console.error(
      "Public SmartTap network error:",
      error,
    );

    throw new Error(
      "Unable to connect to SmartTap server.",
      {
        cause: error,
      },
    );
  }

  let data:
    | PublicSmartTapCard
    | ApiError;

  try {
    data = (await response.json()) as
      | PublicSmartTapCard
      | ApiError;
  } catch (error) {
    console.error(
      "Invalid SmartTap API response:",
      error,
    );

    throw new Error(
      "Unable to read SmartTap profile.",
      {
        cause: error,
      },
    );
  }

  if (!response.ok) {
    const errorData = data as ApiError;

    console.error(
      "Public SmartTap API error:",
      response.status,
      errorData,
    );

    throw new Error(
      errorData.detail ||
        errorData.message ||
        `SmartTap profile request failed (${response.status}).`,
    );
  }

  const card =
    data as PublicSmartTapCard;

  return {
    ...card,

    profile_image:
      normalizeBackendFileUrl(
        card.profile_image,
      ),

    cover_image:
      normalizeBackendFileUrl(
        card.cover_image,
      ),

    company_logo:
      normalizeBackendFileUrl(
        card.company_logo,
      ),

    qr_image:
      normalizeBackendFileUrl(
        card.qr_image,
      ),
  };
}