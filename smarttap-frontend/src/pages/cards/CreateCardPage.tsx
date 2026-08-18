import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  CreditCard,

  Globe2,
  ImagePlus,
  Mail,
  MapPin,
  Palette,
  Phone,
  Play,
  Plus,
  QrCode,
  RadioTower,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  UsersRound,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { SmartInput } from "../../components/ui/SmartInput";
import { ROUTES } from "../../constants/routes";

import {
  createCompany,
  getMyCompany,
  updateCompany,
} from "../../services/api/companyApi";
import {
  createProfile,
  getMyProfile,
  updateProfile,
} from "../../services/api/profileApi";
import {
  createSmartTapCard,
  updateSmartTapCard,
} from "../../services/api/cardApi";

import "./CreateCardPage.css";

type CardTheme =
  | "indigo"
  | "ocean"
  | "emerald"
  | "sunset"
  | "midnight";

type FormSection =
  | "identity"
  | "contact"
  | "social"
  | "design"
  | "features";

type SocialLinkKey =
  | "linkedin"
  | "instagram"
  | "facebook"
  | "youtube";

type CreateCardForm = {
  cardName: string;
  fullName: string;
  designation: string;
  companyName: string;
  professionalBio: string;
  email: string;
  phone: string;
  alternatePhone: string;
  website: string;
  address: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  youtube: string;
  theme: CardTheme;
  enableNfc: boolean;
  enableQr: boolean;
  enableLeadCapture: boolean;
  enableMeetingButton: boolean;
};

type CreateCardErrors = Partial<
  Record<keyof CreateCardForm, string>
>;

type SavedCardDraft = {
  id: string;
  createdAt: string;
  updatedAt: string;
  profileImage: string;
  form: CreateCardForm;
};

type WorkingCardState = {
  form: CreateCardForm;
  profileImage: string;
};

type ThemeOption = {
  value: CardTheme;
  label: string;
  description: string;
};

type SocialField = {
  key: SocialLinkKey;
  label: string;
  placeholder: string;
  icon: LucideIcon;
};

type FeatureToggleProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

const CARD_DRAFTS_STORAGE_KEY =
  "smarttap.cardDrafts";

const CURRENT_CARD_STORAGE_KEY =
  "smarttap.currentCardForm";

const DEFAULT_FORM: CreateCardForm = {
  cardName: "",
  fullName: "",
  designation: "",
  companyName: "",
  professionalBio: "",
  email: "",
  phone: "",
  alternatePhone: "",
  website: "",
  address: "",
  linkedin: "",
  instagram: "",
  facebook: "",
  youtube: "",
  theme: "indigo",
  enableNfc: true,
  enableQr: true,
  enableLeadCapture: true,
  enableMeetingButton: false,
};

const THEME_OPTIONS: ThemeOption[] = [
  {
    value: "indigo",
    label: "AiGONIC Indigo",
    description:
      "Premium AI-first identity with deep indigo and violet glow.",
  },
  {
    value: "ocean",
    label: "Ocean Blue",
    description:
      "Modern, trusted and polished for technology professionals.",
  },
  {
    value: "emerald",
    label: "Emerald Growth",
    description:
      "Fresh, confident and ideal for founders and consultants.",
  },
  {
    value: "sunset",
    label: "Sunset Gold",
    description:
      "Warm, premium and energetic with executive presence.",
  },
  {
    value: "midnight",
    label: "Midnight Black",
    description:
      "Luxury minimal styling for senior leaders and premium brands.",
  },
];

const SOCIAL_FIELDS: SocialField[] = [
  {
    key: "linkedin",
    label: "LinkedIn",
    placeholder:
      "https://linkedin.com/in/username",
    icon: BriefcaseBusiness,
  },
  {
    key: "instagram",
    label: "Instagram",
    placeholder:
      "https://instagram.com/username",
    icon: Camera,
  },
  {
    key: "facebook",
    label: "Facebook",
    placeholder:
      "https://facebook.com/username",
    icon: UsersRound,
  },
  {
    key: "youtube",
    label: "YouTube",
    placeholder:
      "https://youtube.com/@channel",
    icon: Play,
  },
];

const FORM_SECTIONS: Array<{
  id: FormSection;
  label: string;
  icon: LucideIcon;
}> = [
  {
    id: "identity",
    label: "Identity",
    icon: UserRound,
  },
  {
    id: "contact",
    label: "Contact",
    icon: Phone,
  },
  {
    id: "social",
    label: "Social",
    icon: Globe2,
  },
  {
    id: "design",
    label: "Design",
    icon: Palette,
  },
  {
    id: "features",
    label: "Features",
    icon: ShieldCheck,
  },
];

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (words.length === 0) {
    return "ST";
  }

  return words
    .map((word) =>
      word.charAt(0).toUpperCase(),
    )
    .join("");
}

function normalizeWebsite(
  value: string,
): string {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "";
  }

  if (
    trimmedValue.startsWith("http://") ||
    trimmedValue.startsWith("https://")
  ) {
    return trimmedValue;
  }

  return `https://${trimmedValue}`;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value,
  );
}

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");

  return (
    digits.length >= 10 &&
    digits.length <= 15
  );
}

function isValidOptionalUrl(
  value: string,
): boolean {
  if (!value.trim()) {
    return true;
  }

  try {
    new URL(normalizeWebsite(value));
    return true;
  } catch {
    return false;
  }
}


function readWorkingCardState(): WorkingCardState | null {
  try {
    const storedValue =
      window.localStorage.getItem(
        CURRENT_CARD_STORAGE_KEY,
      );

    if (!storedValue) {
      return null;
    }

    const parsedValue = JSON.parse(
      storedValue,
    ) as Partial<WorkingCardState>;

    if (
      !parsedValue ||
      typeof parsedValue !== "object" ||
      !parsedValue.form
    ) {
      return null;
    }

    return {
      form: {
        ...DEFAULT_FORM,
        ...parsedValue.form,
      },
      profileImage:
        typeof parsedValue.profileImage === "string"
          ? parsedValue.profileImage
          : "",
    };
  } catch (error) {
    console.error(
      "Unable to restore current SmartTap form:",
      error,
    );

    return null;
  }
}


function readSavedDrafts(): SavedCardDraft[] {
  try {
    const storedValue =
      window.localStorage.getItem(
        CARD_DRAFTS_STORAGE_KEY,
      );

    if (!storedValue) {
      return [];
    }

    const parsedValue = JSON.parse(
      storedValue,
    ) as unknown;

    return Array.isArray(parsedValue)
      ? (parsedValue as SavedCardDraft[])
      : [];
  } catch (error) {
    console.error(
      "Unable to read SmartTap drafts:",
      error,
    );

    return [];
  }
}

function createDraftId(): string {
  return `draft-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

const THEME_COLORS: Record<
  CardTheme,
  { primary: string; secondary: string }
> = {
  indigo: {
    primary: "#6C3BFF",
    secondary: "#0E0B2F",
  },
  ocean: {
    primary: "#2563EB",
    secondary: "#0EA5E9",
  },
  emerald: {
    primary: "#10B981",
    secondary: "#064E3B",
  },
  sunset: {
    primary: "#F59E0B",
    secondary: "#F97316",
  },
  midnight: {
    primary: "#111827",
    secondary: "#6C3BFF",
  },
};


function createUniqueSlug(value: string): string {
  const base = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  const suffix = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  return `${base || "smarttap"}-${suffix}`;
}


function optionalValue(value: string): string | null {
  const trimmed = value.trim();
  return trimmed || null;
}


export function CreateCardPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  const requestedDraftId =
    searchParams.get("draftId");

  const editingCardId =
    searchParams.get("cardId");

  const isEditMode =
    searchParams.get("mode") === "edit" &&
    Boolean(editingCardId);

  const [form, setForm] =
    useState<CreateCardForm>(() => {
      return (
        readWorkingCardState()?.form ??
        DEFAULT_FORM
      );
    });

  const [errors, setErrors] =
    useState<CreateCardErrors>({});

  const [activeSection, setActiveSection] =
    useState<FormSection>("identity");

  const [profileImage, setProfileImage] =
    useState(() => {
      return (
        readWorkingCardState()
          ?.profileImage ?? ""
      );
    });

  const [savedDrafts, setSavedDrafts] =
    useState<SavedCardDraft[]>([]);

  const [activeDraftId, setActiveDraftId] =
    useState<string | null>(null);

  const [isDraftPanelOpen, setIsDraftPanelOpen] =
    useState(false);

  const [isSavingDraft, setIsSavingDraft] =
    useState(false);

  const [isPublishing, setIsPublishing] =
    useState(false);

  const [lastSavedAt, setLastSavedAt] =
    useState("");

  useEffect(() => {
    const drafts = readSavedDrafts();

    setSavedDrafts(drafts);

    if (!requestedDraftId) {
      return;
    }

    const requestedDraft = drafts.find(
      (draft) =>
        draft.id === requestedDraftId,
    );

    if (!requestedDraft) {
      toast.error(
        "The selected SmartTap draft could not be found.",
      );
      return;
    }

    setForm({
      ...DEFAULT_FORM,
      ...requestedDraft.form,
    });
    setProfileImage(
      requestedDraft.profileImage ?? "",
    );
    setActiveDraftId(requestedDraft.id);
    setActiveSection("identity");

    const savedTime =
      new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(
        new Date(requestedDraft.updatedAt),
      );

    setLastSavedAt(savedTime);
  }, [requestedDraftId]);

  useEffect(() => {
    const workingState: WorkingCardState = {
      form,
      profileImage,
    };

    window.localStorage.setItem(
      CURRENT_CARD_STORAGE_KEY,
      JSON.stringify(workingState),
    );
  }, [form, profileImage]);

  useEffect(() => {
    if (!isEditMode || !editingCardId) {
      return;
    }

    /*
     * Production backend integration point:
     * const card =
     *   await cardsService.getById(
     *     editingCardId,
     *   );
     * setForm(card.form);
     * setProfileImage(card.profileImageUrl);
     */
  }, [editingCardId, isEditMode]);

  const completionPercentage = useMemo(() => {
    const requiredValues = [
      form.cardName,
      form.fullName,
      form.designation,
      form.companyName,
      form.email,
      form.phone,
    ];

    const optionalValues = [
      form.professionalBio,
      form.website,
      form.address,
      form.linkedin,
      form.instagram,
      form.facebook,
      form.youtube,
      profileImage,
    ];

    const requiredScore =
      (requiredValues.filter(
        (value) => value.trim(),
      ).length /
        requiredValues.length) *
      70;

    const optionalScore =
      (optionalValues.filter(
        (value) => value.trim(),
      ).length /
        optionalValues.length) *
      30;

    return Math.round(
      requiredScore + optionalScore,
    );
  }, [form, profileImage]);

  const visibleSocialLinks = useMemo(
    () =>
      SOCIAL_FIELDS.filter((field) =>
        form[field.key].trim(),
      ),
    [form],
  );

  const updateField = <
    Key extends keyof CreateCardForm,
  >(
    key: Key,
    value: CreateCardForm[Key],
  ) => {
    setForm((currentForm) => ({
      ...currentForm,
      [key]: value,
    }));

    if (errors[key]) {
      setErrors((currentErrors) => ({
        ...currentErrors,
        [key]: undefined,
      }));
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: CreateCardErrors = {};

    if (!form.cardName.trim()) {
      nextErrors.cardName =
        "Enter a name for this SmartTap card.";
    }

    if (!form.fullName.trim()) {
      nextErrors.fullName =
        "Enter the card owner’s full name.";
    }

    if (!form.designation.trim()) {
      nextErrors.designation =
        "Enter a professional designation.";
    }

    if (!form.companyName.trim()) {
      nextErrors.companyName =
        "Enter the company or organization name.";
    }

    if (!form.email.trim()) {
      nextErrors.email =
        "Enter a professional email address.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email =
        "Enter a valid email address.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone =
        "Enter a primary contact number.";
    } else if (!isValidPhone(form.phone)) {
      nextErrors.phone =
        "Enter a valid contact number.";
    }

    if (
      form.alternatePhone.trim() &&
      !isValidPhone(form.alternatePhone)
    ) {
      nextErrors.alternatePhone =
        "Enter a valid alternate number.";
    }

    if (!isValidOptionalUrl(form.website)) {
      nextErrors.website =
        "Enter a valid website address.";
    }

    SOCIAL_FIELDS.forEach((field) => {
      if (
        !isValidOptionalUrl(
          form[field.key],
        )
      ) {
        nextErrors[field.key] =
          `Enter a valid ${field.label} URL.`;
      }
    });

    setErrors(nextErrors);

    const firstError = Object.keys(
      nextErrors,
    )[0] as
      | keyof CreateCardForm
      | undefined;

    if (firstError) {
      if (
        [
          "cardName",
          "fullName",
          "designation",
          "companyName",
          "professionalBio",
        ].includes(firstError)
      ) {
        setActiveSection("identity");
      } else if (
        [
          "email",
          "phone",
          "alternatePhone",
          "website",
          "address",
        ].includes(firstError)
      ) {
        setActiveSection("contact");
      } else {
        setActiveSection("social");
      }
    }

    return (
      Object.keys(nextErrors).length === 0
    );
  };

  const handleProfileImageChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "Upload a JPG, PNG or WebP image.",
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        "Profile image must be smaller than 5 MB.",
      );
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData =
        typeof reader.result === "string"
          ? reader.result
          : "";

      setProfileImage(imageData);
      toast.success("Profile image added.");
    };

    reader.onerror = () => {
      toast.error(
        "Unable to read the selected image.",
      );
    };

    reader.readAsDataURL(file);
  };

  const handleRemoveProfileImage = () => {
    setProfileImage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);

    try {
      const currentTime =
        new Date().toISOString();

      const draftId =
        activeDraftId ?? createDraftId();

      const existingDraft =
        savedDrafts.find(
          (draft) =>
            draft.id === draftId,
        );

      const savedDraft: SavedCardDraft = {
        id: draftId,
        createdAt:
          existingDraft?.createdAt ??
          currentTime,
        updatedAt: currentTime,
        profileImage,
        form,
      };

      const nextDrafts = existingDraft
        ? savedDrafts.map((draft) =>
            draft.id === draftId
              ? savedDraft
              : draft,
          )
        : [savedDraft, ...savedDrafts];

      window.localStorage.setItem(
        CARD_DRAFTS_STORAGE_KEY,
        JSON.stringify(nextDrafts),
      );

      setSavedDrafts(nextDrafts);
      setActiveDraftId(draftId);

      const savedTime =
        new Intl.DateTimeFormat("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date());

      setLastSavedAt(savedTime);

      toast.success(
        existingDraft
          ? "Draft updated successfully."
          : "New SmartTap draft saved.",
      );
    } catch (error) {
      console.error(
        "Unable to save draft:",
        error,
      );

      toast.error(
        "Unable to save the draft.",
      );
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleRestoreDraft = (
    draft: SavedCardDraft,
  ) => {
    setForm({
      ...DEFAULT_FORM,
      ...draft.form,
    });
    setProfileImage(
      draft.profileImage ?? "",
    );
    setActiveDraftId(draft.id);
    setErrors({});
    setActiveSection("identity");
    setIsDraftPanelOpen(false);

    const savedTime =
      new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(draft.updatedAt));

    setLastSavedAt(savedTime);

    toast.success(
      `"${draft.form.cardName || "Untitled card"}" opened.`,
    );
  };

  const handleDeleteDraft = (
    draftId: string,
  ) => {
    const shouldDelete =
      window.confirm(
        "Delete this saved draft permanently?",
      );

    if (!shouldDelete) {
      return;
    }

    const nextDrafts =
      savedDrafts.filter(
        (draft) =>
          draft.id !== draftId,
      );

    window.localStorage.setItem(
      CARD_DRAFTS_STORAGE_KEY,
      JSON.stringify(nextDrafts),
    );

    setSavedDrafts(nextDrafts);

    if (activeDraftId === draftId) {
      setActiveDraftId(null);
      setLastSavedAt("");
    }

    toast.success("Draft deleted.");
  };

  const handlePublish = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Review the highlighted details.",
      );
      return;
    }

    if (isPublishing) {
      return;
    }

    setIsPublishing(true);

    try {
      const normalizedWebsite =
        normalizeWebsite(form.website);

      const companyPayload = {
        company_name:
          form.companyName.trim(),
        email:
          form.email.trim().toLowerCase(),
        phone:
          form.phone.trim(),
        website:
          normalizedWebsite || null,
        address:
          optionalValue(form.address),
        logo: null,
      };

      let company =
        await getMyCompany();

      if (company) {
        company = await updateCompany(
          companyPayload,
        );
      } else {
        company = await createCompany(
          companyPayload,
        );
      }

      let profile =
        await getMyProfile();

      const commonProfilePayload = {
        company_id: company.id,
        full_name:
          form.fullName.trim(),
        designation:
          optionalValue(
            form.designation,
          ),
        department: null,
        bio:
          optionalValue(
            form.professionalBio,
          ),
        phone:
          optionalValue(form.phone),
        email:
          form.email
            .trim()
            .toLowerCase(),
        website:
          normalizedWebsite || null,
        address:
          optionalValue(form.address),
        /*
         * The current UI stores selected photos as a base64 data URL.
         * Do not put that large value into a normal VARCHAR field.
         * Keep preview/draft locally until /upload/profile is wired.
         */
        profile_image:
          profileImage &&
          !profileImage.startsWith(
            "data:",
          )
            ? profileImage
            : null,
        cover_image: null,
        whatsapp: null,
        linkedin:
          form.linkedin.trim()
            ? normalizeWebsite(
                form.linkedin,
              )
            : null,
        github: null,
        instagram:
          form.instagram.trim()
            ? normalizeWebsite(
                form.instagram,
              )
            : null,
        facebook:
          form.facebook.trim()
            ? normalizeWebsite(
                form.facebook,
              )
            : null,
        twitter: null,
        youtube:
          form.youtube.trim()
            ? normalizeWebsite(
                form.youtube,
              )
            : null,
        map_url: null,
        qr_code: null,
        nfc_uid: null,
      };

      if (profile) {
        profile = await updateProfile(
          commonProfilePayload,
        );
      } else {
        profile = await createProfile({
          ...commonProfilePayload,
          slug: createUniqueSlug(
            form.fullName,
          ),
        });
      }

      const colors =
        THEME_COLORS[form.theme];

      const cardPayload = {
        company_id: company.id,
        profile_id: profile.id,
        card_name:
          form.cardName.trim(),
        slug: createUniqueSlug(
          form.cardName,
        ),
        theme: form.theme,
        primary_color:
          colors.primary,
        secondary_color:
          colors.secondary,
        is_public: true,
      };

      const backendCard = isEditMode
        ? await updateSmartTapCard({
            card_name:
              cardPayload.card_name,
            theme:
              cardPayload.theme,
            primary_color:
              cardPayload.primary_color,
            secondary_color:
              cardPayload.secondary_color,
            is_public: true,
          })
        : await createSmartTapCard(
            cardPayload,
          );

      const previewCard = {
        ...form,
        website:
          normalizedWebsite,
        linkedin:
          form.linkedin.trim()
            ? normalizeWebsite(
                form.linkedin,
              )
            : "",
        instagram:
          form.instagram.trim()
            ? normalizeWebsite(
                form.instagram,
              )
            : "",
        facebook:
          form.facebook.trim()
            ? normalizeWebsite(
                form.facebook,
              )
            : "",
        youtube:
          form.youtube.trim()
            ? normalizeWebsite(
                form.youtube,
              )
            : "",
        profileImage,
        id: backendCard.id,
        slug: backendCard.slug,
        companyId: company.id,
        profileId: profile.id,
        status: "published" as const,
      };

      // This is preview state only. The actual company, profile and card
      // are already stored in the backend database at this point.
      window.sessionStorage.setItem(
        "smarttap.pendingCardPreview",
        JSON.stringify(previewCard),
      );

      if (activeDraftId) {
        const remainingDrafts =
          savedDrafts.filter(
            (draft) =>
              draft.id !==
              activeDraftId,
          );

        window.localStorage.setItem(
          CARD_DRAFTS_STORAGE_KEY,
          JSON.stringify(
            remainingDrafts,
          ),
        );
        setSavedDrafts(
          remainingDrafts,
        );
        setActiveDraftId(null);
      }

      window.localStorage.removeItem(
        CURRENT_CARD_STORAGE_KEY,
      );

      toast.success(
        isEditMode
          ? "Smart card updated successfully."
          : "Smart card published successfully.",
      );

      navigate(
        ROUTES.CARD_PREVIEW,
        {
          state: {
            card: previewCard,
            backendCard,
          },
        },
      );
    } catch (error) {
      console.error(
        "Unable to publish card:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to publish the SmartTap card.",
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="dashboard-page create-card-page">
      <header className="create-card-page__header">
        <div className="create-card-page__header-left">
          <SmartButton
            type="button"
            variant="secondary"
            size="md"
            className="create-card-page__back"
            leftIcon={
              <ArrowLeft
                size={19}
                aria-hidden="true"
              />
            }
            onClick={() =>
              navigate(ROUTES.CARDS)
            }
          >
            My Cards
          </SmartButton>

          <div className="create-card-page__heading">
            <span className="dashboard-page__eyebrow">
              <Sparkles
                size={15}
                aria-hidden="true"
              />
              SmartTap identity builder
            </span>

            <h1 className="dashboard-page__title">
              {isEditMode
                ? "Edit Smart Card"
                : "Create Smart Card"}
            </h1>

            <p className="dashboard-page__description">
              Build a modern NFC and QR-powered
              professional identity with live
              preview, smart features and
              reusable drafts.
            </p>
          </div>
        </div>

        <div className="create-card-page__header-actions">
          {lastSavedAt && (
            <span className="create-card-page__saved-time">
              <CheckCircle2
                size={16}
                aria-hidden="true"
              />
              Saved at {lastSavedAt}
            </span>
          )}

          <SmartButton
            type="button"
            variant="secondary"
            size="md"
            leftIcon={
              <Save
                size={18}
                aria-hidden="true"
              />
            }
            loading={isSavingDraft}
            disabled={isPublishing}
            onClick={() => {
              void handleSaveDraft();
            }}
          >
            Save Draft
          </SmartButton>

          <SmartButton
            type="submit"
            form="create-card-form"
            variant="arrow"
            size="md"
            rightIcon={
              <ArrowRight
                size={18}
                aria-hidden="true"
              />
            }
            loading={isPublishing}
            disabled={isSavingDraft}
          >
            Publish & Preview
          </SmartButton>
        </div>
      </header>

      <section className="create-card-page__progress dashboard-surface">
        <div className="create-card-page__progress-info">
          <span className="create-card-page__progress-icon">
            <CreditCard
              size={22}
              aria-hidden="true"
            />
          </span>

          <div>
            <small>Card completion</small>
            <strong>
              {completionPercentage}% complete
            </strong>
          </div>
        </div>

        <div
          className="create-card-page__progress-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={
            completionPercentage
          }
        >
          <span
            style={{
              width: `${completionPercentage}%`,
            }}
          />
        </div>

        <SmartButton
          type="button"
          variant="outline"
          size="sm"
          leftIcon={
            <Save
              size={16}
              aria-hidden="true"
            />
          }
          onClick={() =>
            setIsDraftPanelOpen(
              (currentValue) =>
                !currentValue,
            )
          }
        >
          Saved Drafts ({savedDrafts.length})
        </SmartButton>
      </section>

      {isDraftPanelOpen && (
        <section className="create-card-drafts dashboard-surface">
          <header className="create-card-drafts__header">
            <div>
              <span>Saved locally</span>
              <h2>
                Continue your saved drafts
              </h2>
              <p>
                Open any saved card and continue
                exactly where you stopped.
              </p>
            </div>
          </header>

          {savedDrafts.length === 0 ? (
            <div className="create-card-drafts__empty">
              <span>
                <Save
                  size={26}
                  aria-hidden="true"
                />
              </span>

              <div>
                <strong>
                  No saved drafts yet
                </strong>
                <p>
                  Fill the form and select Save
                  Draft. Your draft will appear
                  here.
                </p>
              </div>
            </div>
          ) : (
            <div className="create-card-drafts__grid">
              {savedDrafts.map((draft) => (
                <article
                  key={draft.id}
                  className={
                    activeDraftId === draft.id
                      ? "create-card-draft create-card-draft--active"
                      : "create-card-draft"
                  }
                >
                  <div
                    className={`create-card-draft__visual create-card-draft__visual--${draft.form.theme}`}
                  >
                    <span className="create-card-draft__avatar">
                      {draft.profileImage ? (
                        <img
                          src={
                            draft.profileImage
                          }
                          alt=""
                        />
                      ) : (
                        getInitials(
                          draft.form.fullName,
                        )
                      )}
                    </span>

                    <div>
                      <strong>
                        {draft.form.fullName ||
                          "Your Name"}
                      </strong>
                      <span>
                        {draft.form.designation ||
                          "Professional Designation"}
                      </span>
                      <small>
                        {draft.form.companyName ||
                          "Company Name"}
                      </small>
                    </div>
                  </div>

                  <div className="create-card-draft__content">
                    <span>Draft card</span>
                    <h3>
                      {draft.form.cardName ||
                        "Untitled Smart Card"}
                    </h3>
                    <p>
                      Updated{" "}
                      {new Intl.DateTimeFormat(
                        "en-IN",
                        {
                          dateStyle:
                            "medium",
                          timeStyle:
                            "short",
                        },
                      ).format(
                        new Date(
                          draft.updatedAt,
                        ),
                      )}
                    </p>

                    <div>
                      <SmartButton
                        type="button"
                        variant="primary"
                        size="sm"
                        rightIcon={
                          <ArrowRight
                            size={16}
                          />
                        }
                        onClick={() =>
                          handleRestoreDraft(
                            draft,
                          )
                        }
                      >
                        Continue
                      </SmartButton>

                      <SmartButton
                        type="button"
                        variant="danger"
                        size="sm"
                        aria-label="Delete draft"
                        onClick={() =>
                          handleDeleteDraft(
                            draft.id,
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </SmartButton>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="create-card-page__layout">
        <section className="create-card-page__editor">
          <nav
            className="create-card-page__tabs dashboard-surface"
            aria-label="Create card sections"
          >
            {FORM_SECTIONS.map((section) => {
              const Icon = section.icon;

              return (
                <button
                  key={section.id}
                  type="button"
                  className={
                    activeSection === section.id
                      ? "create-card-page__tab create-card-page__tab--active"
                      : "create-card-page__tab"
                  }
                  onClick={() =>
                    setActiveSection(
                      section.id,
                    )
                  }
                >
                  <Icon
                    size={18}
                    aria-hidden="true"
                  />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </nav>

          <form
            id="create-card-form"
            className="create-card-page__form"
            onSubmit={handlePublish}
            noValidate
          >
            {activeSection === "identity" && (
              <section className="create-card-section dashboard-surface">
                <SectionHeader
                  icon={UserRound}
                  eyebrow="Professional identity"
                  title="Introduce the card owner"
                  description="Add the information visitors will see first on the SmartTap profile."
                />

                <div className="create-card-section__content">
                  <div className="create-card-page__photo-field">
                    <div className="create-card-page__photo-preview">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Selected profile"
                        />
                      ) : (
                        <span>
                          {getInitials(
                            form.fullName,
                          )}
                        </span>
                      )}

                      <span className="create-card-page__photo-status">
                        <Camera
                          size={14}
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <div className="create-card-page__photo-content">
                      <strong>
                        Professional profile photo
                      </strong>
                      <p>
                        Upload JPG, PNG or WebP.
                        Maximum file size is 5 MB.
                      </p>

                      <div>
                        <SmartButton
                          type="button"
                          variant="secondary"
                          size="sm"
                          leftIcon={
                            <ImagePlus
                              size={17}
                            />
                          }
                          onClick={() =>
                            fileInputRef.current?.click()
                          }
                        >
                          {profileImage
                            ? "Change Photo"
                            : "Upload Photo"}
                        </SmartButton>

                        {profileImage && (
                          <SmartButton
                            type="button"
                            variant="danger"
                            size="sm"
                            leftIcon={
                              <Trash2
                                size={17}
                              />
                            }
                            onClick={
                              handleRemoveProfileImage
                            }
                          >
                            Remove
                          </SmartButton>
                        )}
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={
                        handleProfileImageChange
                      }
                    />
                  </div>

                  <div className="create-card-page__form-grid">
                    <SmartInput
                      id="card-name"
                      label="Card name"
                      placeholder="Example: Founder Card"
                      leftIcon={
                        <CreditCard
                          size={19}
                        />
                      }
                      value={form.cardName}
                      error={errors.cardName}
                      onChange={(event) =>
                        updateField(
                          "cardName",
                          event.target.value,
                        )
                      }
                      required
                    />

                    <SmartInput
                      id="full-name"
                      label="Full name"
                      placeholder="Enter full name"
                      leftIcon={
                        <UserRound size={19} />
                      }
                      value={form.fullName}
                      error={errors.fullName}
                      onChange={(event) =>
                        updateField(
                          "fullName",
                          event.target.value,
                        )
                      }
                      required
                    />

                    <SmartInput
                      id="designation"
                      label="Designation"
                      placeholder="Example: Founder & CEO"
                      leftIcon={
                        <BadgeCheck
                          size={19}
                        />
                      }
                      value={form.designation}
                      error={
                        errors.designation
                      }
                      onChange={(event) =>
                        updateField(
                          "designation",
                          event.target.value,
                        )
                      }
                      required
                    />

                    <SmartInput
                      id="company-name"
                      label="Company or organization"
                      placeholder="Enter company name"
                      leftIcon={
                        <Building2
                          size={19}
                        />
                      }
                      value={form.companyName}
                      error={
                        errors.companyName
                      }
                      onChange={(event) =>
                        updateField(
                          "companyName",
                          event.target.value,
                        )
                      }
                      required
                    />
                  </div>

                  <label className="create-card-page__textarea-field">
                    <span>
                      Professional bio
                      <small>
                        {
                          form
                            .professionalBio
                            .length
                        }
                        /300
                      </small>
                    </span>

                    <textarea
                      rows={5}
                      maxLength={300}
                      placeholder="Write a short, confident professional introduction..."
                      value={
                        form.professionalBio
                      }
                      onChange={(event) =>
                        updateField(
                          "professionalBio",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                </div>
              </section>
            )}

            {activeSection === "contact" && (
              <section className="create-card-section dashboard-surface">
                <SectionHeader
                  icon={Phone}
                  eyebrow="Contact information"
                  title="Make connection effortless"
                  description="Add verified channels through which people can reach the card owner."
                />

                <div className="create-card-section__content">
                  <div className="create-card-page__form-grid">
                    <SmartInput
                      id="email"
                      label="Professional email"
                      type="email"
                      placeholder="name@company.com"
                      leftIcon={
                        <Mail size={19} />
                      }
                      value={form.email}
                      error={errors.email}
                      onChange={(event) =>
                        updateField(
                          "email",
                          event.target.value,
                        )
                      }
                      required
                    />

                    <SmartInput
                      id="phone"
                      label="Primary phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      leftIcon={
                        <Phone size={19} />
                      }
                      value={form.phone}
                      error={errors.phone}
                      onChange={(event) =>
                        updateField(
                          "phone",
                          event.target.value,
                        )
                      }
                      required
                    />

                    <SmartInput
                      id="alternate-phone"
                      label="Alternate phone"
                      type="tel"
                      placeholder="Optional contact number"
                      leftIcon={
                        <Phone size={19} />
                      }
                      value={
                        form.alternatePhone
                      }
                      error={
                        errors.alternatePhone
                      }
                      onChange={(event) =>
                        updateField(
                          "alternatePhone",
                          event.target.value,
                        )
                      }
                    />

                    <SmartInput
                      id="website"
                      label="Website"
                      type="url"
                      placeholder="www.company.com"
                      leftIcon={
                        <Globe2 size={19} />
                      }
                      value={form.website}
                      error={errors.website}
                      onChange={(event) =>
                        updateField(
                          "website",
                          event.target.value,
                        )
                      }
                    />
                  </div>

                  <label className="create-card-page__textarea-field">
                    <span>
                      Business address
                    </span>

                    <textarea
                      rows={4}
                      placeholder="Enter office or business address..."
                      value={form.address}
                      onChange={(event) =>
                        updateField(
                          "address",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                </div>
              </section>
            )}

            {activeSection === "social" && (
              <section className="create-card-section dashboard-surface">
                <SectionHeader
                  icon={Globe2}
                  eyebrow="Social presence"
                  title="Connect every digital channel"
                  description="Add only the professional social profiles that should appear publicly."
                />

                <div className="create-card-section__content">
                  <div className="create-card-page__social-grid">
                    {SOCIAL_FIELDS.map(
                      (field) => {
                        const Icon =
                          field.icon;

                        return (
                          <SmartInput
                            key={field.key}
                            id={field.key}
                            label={field.label}
                            type="url"
                            placeholder={
                              field.placeholder
                            }
                            leftIcon={
                              <Icon
                                size={19}
                              />
                            }
                            value={
                              form[field.key]
                            }
                            error={
                              errors[field.key]
                            }
                            onChange={(
                              event,
                            ) =>
                              updateField(
                                field.key,
                                event.target
                                  .value,
                              )
                            }
                          />
                        );
                      },
                    )}
                  </div>

                  <div className="create-card-page__social-note">
                    <ShieldCheck
                      size={21}
                      aria-hidden="true"
                    />
                    <div>
                      <strong>
                        Public visibility is
                        controlled
                      </strong>
                      <span>
                        Only the social links
                        entered here will appear
                        on the published card.
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeSection === "design" && (
              <section className="create-card-section dashboard-surface">
                <SectionHeader
                  icon={Palette}
                  eyebrow="Card appearance"
                  title="Choose a premium identity theme"
                  description="All dark themes use clear white bold typography for maximum readability."
                />

                <div className="create-card-section__content">
                  <div className="create-card-page__themes">
                    {THEME_OPTIONS.map(
                      (theme) => (
                        <button
                          key={theme.value}
                          type="button"
                          className={
                            form.theme ===
                            theme.value
                              ? `create-card-page__theme create-card-page__theme--${theme.value} create-card-page__theme--selected`
                              : `create-card-page__theme create-card-page__theme--${theme.value}`
                          }
                          aria-pressed={
                            form.theme ===
                            theme.value
                          }
                          onClick={() =>
                            updateField(
                              "theme",
                              theme.value,
                            )
                          }
                        >
                          <span className="create-card-page__theme-preview">
                            <i />
                            <i />
                            <i />

                            {form.theme ===
                              theme.value && (
                              <strong>
                                <Check
                                  size={17}
                                />
                              </strong>
                            )}
                          </span>

                          <span className="create-card-page__theme-content">
                            <strong>
                              {theme.label}
                            </strong>
                            <small>
                              {
                                theme.description
                              }
                            </small>
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeSection === "features" && (
              <section className="create-card-section dashboard-surface">
                <SectionHeader
                  icon={ShieldCheck}
                  eyebrow="Smart features"
                  title="Configure card interactions"
                  description="Choose how visitors discover, save and engage with this SmartTap card."
                />

                <div className="create-card-section__content">
                  <div className="create-card-page__feature-list">
                    <FeatureToggle
                      icon={RadioTower}
                      title="Enable NFC interactions"
                      description="Allow compatible SmartTap NFC products to open this profile."
                      checked={form.enableNfc}
                      onChange={(checked) =>
                        updateField(
                          "enableNfc",
                          checked,
                        )
                      }
                    />

                    <FeatureToggle
                      icon={QrCode}
                      title="Enable dynamic QR code"
                      description="Generate a scannable QR code linked to this card."
                      checked={form.enableQr}
                      onChange={(checked) =>
                        updateField(
                          "enableQr",
                          checked,
                        )
                      }
                    />

                    <FeatureToggle
                      icon={UserRound}
                      title="Enable lead capture"
                      description="Allow visitors to share their business details securely."
                      checked={
                        form.enableLeadCapture
                      }
                      onChange={(checked) =>
                        updateField(
                          "enableLeadCapture",
                          checked,
                        )
                      }
                    />

                    <FeatureToggle
                      icon={CalendarDays}
                      title="Enable meeting action"
                      description="Display a prominent schedule-meeting button on the card."
                      checked={
                        form.enableMeetingButton
                      }
                      onChange={(checked) =>
                        updateField(
                          "enableMeetingButton",
                          checked,
                        )
                      }
                    />
                  </div>
                </div>
              </section>
            )}
          </form>
        </section>

        <aside className="create-card-page__preview-column">
          <div className="create-card-page__preview-sticky">
            <header className="create-card-page__preview-header">
              <div>
                <span>Live preview</span>
                <strong>
                  SmartTap public profile
                </strong>
              </div>

              <span className="create-card-page__preview-live">
                <i />
                Live
              </span>
            </header>

            <div className="create-card-page__phone">
              <span className="create-card-page__phone-speaker" />

              <div
                className={`create-card-preview create-card-preview--${form.theme}`}
              >
                <div className="create-card-preview__grid" />

                <header className="create-card-preview__brand">
                  <span>
                    <Wifi
                      size={19}
                      aria-hidden="true"
                    />
                  </span>

                  <strong>SmartTap</strong>

                  {form.enableNfc && (
                    <RadioTower
                      size={20}
                      aria-hidden="true"
                    />
                  )}
                </header>

                <div className="create-card-preview__profile">
                  <div className="create-card-preview__avatar">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt=""
                      />
                    ) : (
                      <span>
                        {getInitials(
                          form.fullName,
                        )}
                      </span>
                    )}
                  </div>

                  <h2>
                    {form.fullName.trim() ||
                      "Your Name"}
                  </h2>

                  <p>
                    {form.designation.trim() ||
                      "Professional Designation"}
                  </p>

                  <strong>
                    {form.companyName.trim() ||
                      "Company Name"}
                  </strong>

                  {form.professionalBio && (
                    <small>
                      {form.professionalBio}
                    </small>
                  )}
                </div>

                <div className="create-card-preview__actions">
                  {form.phone && (
                    <a
                      href={`tel:${form.phone}`}
                      aria-label="Call"
                    >
                      <Phone size={18} />
                    </a>
                  )}

                  {form.email && (
                    <a
                      href={`mailto:${form.email}`}
                      aria-label="Email"
                    >
                      <Mail size={18} />
                    </a>
                  )}

                  {form.website && (
                    <a
                      href={normalizeWebsite(
                        form.website,
                      )}
                      aria-label="Website"
                    >
                      <Globe2 size={18} />
                    </a>
                  )}

                  {form.address && (
                    <span>
                      <MapPin size={18} />
                    </span>
                  )}
                </div>

                {visibleSocialLinks.length >
                  0 && (
                  <div className="create-card-preview__socials">
                    {visibleSocialLinks.map(
                      (field) => {
                        const Icon =
                          field.icon;

                        return (
                          <span
                            key={field.key}
                          >
                            <Icon
                              size={17}
                            />
                          </span>
                        );
                      },
                    )}
                  </div>
                )}

                {form.enableLeadCapture && (
                  <button
                    type="button"
                    className="create-card-preview__primary-action"
                  >
                    <Plus size={18} />
                    Save Contact
                  </button>
                )}

                {form.enableMeetingButton && (
                  <button
                    type="button"
                    className="create-card-preview__secondary-action"
                  >
                    Schedule Meeting
                    <ArrowRight size={17} />
                  </button>
                )}

                <footer className="create-card-preview__footer">
                  <span>
                    {form.cardName.trim() ||
                      "SmartTap Card"}
                  </span>

                  {form.enableQr && (
                    <QrCode
                      size={28}
                      aria-hidden="true"
                    />
                  )}
                </footer>
              </div>
            </div>

            <div className="create-card-page__preview-security">
              <ShieldCheck
                size={21}
                aria-hidden="true"
              />

              <div>
                <strong>
                  Secure SmartTap profile
                </strong>
                <span>
                  The public URL and QR code
                  will be generated by the
                  production backend after
                  publishing.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="create-card-page__mobile-actions">
        <SmartButton
          type="button"
          variant="secondary"
          size="md"
          leftIcon={<Save size={18} />}
          loading={isSavingDraft}
          disabled={isPublishing}
          onClick={() => {
            void handleSaveDraft();
          }}
        >
          Save Draft
        </SmartButton>

        <SmartButton
          type="submit"
          form="create-card-form"
          variant="arrow"
          size="md"
          rightIcon={
            <ArrowRight size={18} />
          }
          loading={isPublishing}
          disabled={isSavingDraft}
        >
          Preview
        </SmartButton>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="create-card-section__header">
      <span className="create-card-section__icon">
        <Icon
          size={22}
          aria-hidden="true"
        />
      </span>

      <div>
        <span>{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </header>
  );
}

function FeatureToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: FeatureToggleProps) {
  return (
    <label
      className={
        checked
          ? "create-card-page__feature create-card-page__feature--active"
          : "create-card-page__feature"
      }
    >
      <span className="create-card-page__feature-icon">
        <Icon
          size={21}
          aria-hidden="true"
        />
      </span>

      <span className="create-card-page__feature-content">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) =>
          onChange(event.target.checked)
        }
      />

      <span className="create-card-page__switch">
        <i />
      </span>
    </label>
  );
}