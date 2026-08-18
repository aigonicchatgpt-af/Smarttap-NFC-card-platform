import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  RadioTower,
  Save,
  Share2,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRound,
  Wifi,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { ROUTES } from "../../constants/routes";

import {
  getSmartTapCardById,
} from "../../services/api/cardApi";

import {
  getMyCompany,
} from "../../services/api/companyApi";

import {
  getMyProfile,
} from "../../services/api/profileApi";

import "./CardPreviewPage.css";

type CardTheme =
  | "indigo"
  | "ocean"
  | "emerald"
  | "sunset"
  | "midnight";

type PreviewCardData = {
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
  profileImage: string;
  status?: "draft" | "published";
  id?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
};

type LocationState = {
  card?: PreviewCardData;
};

type QuickAction = {
  label: string;
  icon: typeof Phone;
  href: string;
};

const EMPTY_CARD: PreviewCardData = {
  cardName: "SmartTap Card",
  fullName: "Your Name",
  designation: "Professional Designation",
  companyName: "Company Name",
  professionalBio:
    "Your professional introduction will appear here.",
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
  profileImage: "",
  status: "draft",
};

function normalizeUrl(value: string): string {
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

function normalizeBackendTheme(
  value?: string | null,
): CardTheme {
  const theme = (value || "")
    .trim()
    .toLowerCase();

  if (theme === "ocean" || theme === "blue") {
    return "ocean";
  }

  if (theme === "emerald") {
    return "emerald";
  }

  if (theme === "sunset" || theme === "orange") {
    return "sunset";
  }

  if (theme === "midnight") {
    return "midnight";
  }

  return "indigo";
}


function readPreviewCard(): PreviewCardData {
  try {
    const storedValue =
      window.sessionStorage.getItem(
        "smarttap.pendingCardPreview",
      );

    if (!storedValue) {
      return EMPTY_CARD;
    }

    const parsedValue = JSON.parse(
      storedValue,
    ) as Partial<PreviewCardData>;

    return {
      ...EMPTY_CARD,
      ...parsedValue,
    };
  } catch (error) {
    console.error(
      "Unable to read preview card:",
      error,
    );

    return EMPTY_CARD;
  }
}

function createVCard(
  card: PreviewCardData,
): string {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${card.fullName}`,
    `ORG:${card.companyName}`,
    `TITLE:${card.designation}`,
    card.phone
      ? `TEL;TYPE=CELL:${card.phone}`
      : "",
    card.alternatePhone
      ? `TEL;TYPE=WORK:${card.alternatePhone}`
      : "",
    card.email
      ? `EMAIL:${card.email}`
      : "",
    card.website
      ? `URL:${normalizeUrl(card.website)}`
      : "",
    card.address
      ? `ADR;TYPE=WORK:;;${card.address};;;;`
      : "",
    card.professionalBio
      ? `NOTE:${card.professionalBio}`
      : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\n");
}

export function CardPreviewPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const locationState =
    location.state as LocationState | null;

  const [card, setCard] =
    useState<PreviewCardData>(
      locationState?.card ?? readPreviewCard(),
    );

  const [isPublishing, setIsPublishing] =
    useState(false);

  const [isPublished, setIsPublished] =
    useState(card.status === "published");

  const [isLoadingCard, setIsLoadingCard] =
    useState(false);

  const [loadError, setLoadError] =
    useState("");

  const [backendSlug, setBackendSlug] =
    useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadRealCard() {
      const params =
        new URLSearchParams(location.search);

      const cardIdParam =
        params.get("cardId");

      const cardId = Number(cardIdParam);

      if (
        !cardIdParam ||
        !Number.isInteger(cardId)
      ) {
        const nextCard =
          locationState?.card ??
          readPreviewCard();

        setCard(nextCard);
        setIsPublished(
          nextCard.status === "published",
        );

        return;
      }

      setIsLoadingCard(true);
      setLoadError("");

      try {
        const [
          backendCard,
          company,
          profile,
        ] = await Promise.all([
          getSmartTapCardById(cardId),
          getMyCompany(),
          getMyProfile(),
        ]);

        if (!isMounted) {
          return;
        }

        const nextCard: PreviewCardData = {
          cardName:
            backendCard.card_name ||
            "SmartTap Card",

          fullName:
            profile?.full_name ||
            "Card Owner",

          designation:
            profile?.designation ||
            "Professional",

          companyName:
            company?.company_name ||
            "Organization",

          professionalBio:
            profile?.bio || "",

          email:
            profile?.email || "",

          phone:
            profile?.phone || "",

          alternatePhone: "",

          website:
            profile?.website ||
            company?.website ||
            "",

          address:
            profile?.address ||
            company?.address ||
            "",

          linkedin:
            profile?.linkedin || "",

          instagram:
            profile?.instagram || "",

          facebook:
            profile?.facebook || "",

          youtube:
            profile?.youtube || "",

          theme:
            normalizeBackendTheme(
              backendCard.theme,
            ),

          enableNfc: true,
          enableQr: true,
          enableLeadCapture: true,
          enableMeetingButton: false,

          profileImage:
            profile?.profile_image || "",

          status: "published",

          id:
            String(backendCard.id),

          isActive:
            backendCard.is_active,

          createdAt:
            backendCard.created_at,

          updatedAt:
            backendCard.updated_at,

          publishedAt:
            backendCard.created_at,
        };

        setCard(nextCard);
        setBackendSlug(
          backendCard.slug,
        );
        setIsPublished(true);

        window.sessionStorage.setItem(
          "smarttap.pendingCardPreview",
          JSON.stringify(nextCard),
        );
      } catch (error) {
        console.error(
          "Unable to load real SmartTap card:",
          error,
        );

        if (!isMounted) {
          return;
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load SmartTap card.",
        );
      } finally {
        if (isMounted) {
          setIsLoadingCard(false);
        }
      }
    }

    void loadRealCard();

    return () => {
      isMounted = false;
    };
  }, [
    location.search,
    locationState,
  ]);

  const publicUrl = useMemo(() => {
    const fallbackSlug = card.fullName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const slug =
      backendSlug ||
      fallbackSlug ||
      "smarttap-profile";

    return `${window.location.origin}/card/${slug}`;
  }, [
    backendSlug,
    card.fullName,
  ]);

  const quickActions = useMemo<
    QuickAction[]
  >(() => {
    const actions: QuickAction[] = [];

    if (card.phone) {
      actions.push({
        label: "Call",
        icon: Phone,
        href: `tel:${card.phone}`,
      });

      actions.push({
        label: "WhatsApp",
        icon: MessageCircle,
        href: `https://wa.me/${card.phone.replace(
          /\D/g,
          "",
        )}`,
      });
    }

    if (card.email) {
      actions.push({
        label: "Email",
        icon: Mail,
        href: `mailto:${card.email}`,
      });
    }

    if (card.website) {
      actions.push({
        label: "Website",
        icon: Globe2,
        href: normalizeUrl(card.website),
      });
    }

    if (card.address) {
      actions.push({
        label: "Directions",
        icon: MapPin,
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          card.address,
        )}`,
      });
    }

    return actions;
  }, [card]);

  const socialLinks = useMemo(
    () =>
      [
        {
          label: "LinkedIn",
          value: card.linkedin,
        },
        {
          label: "Instagram",
          value: card.instagram,
        },
        {
          label: "Facebook",
          value: card.facebook,
        },
        {
          label: "YouTube",
          value: card.youtube,
        },
      ].filter((item) => item.value.trim()),
    [card],
  );

  const handleSaveContact = () => {
    const vCard = createVCard(card);
    const blob = new Blob([vCard], {
      type: "text/vcard;charset=utf-8",
    });

    const objectUrl =
      URL.createObjectURL(blob);

    const anchor =
      document.createElement("a");

    anchor.href = objectUrl;
    anchor.download = `${
      card.fullName
        .trim()
        .replace(/\s+/g, "-") ||
      "smarttap-contact"
    }.vcf`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(objectUrl);

    toast.success(
      "Contact file downloaded.",
    );
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: card.cardName,
          text: `View ${card.fullName}'s SmartTap profile`,
          url: publicUrl,
        });

        return;
      }

      await navigator.clipboard.writeText(
        publicUrl,
      );

      toast.success(
        "Public profile link copied.",
      );
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return;
      }

      toast.error(
        "Unable to share this card.",
      );
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        publicUrl,
      );

      toast.success("Profile link copied.");
    } catch {
      toast.error(
        "Unable to copy the profile link.",
      );
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);

    try {
      if (
        card.status === "published" ||
        backendSlug
      ) {
        toast.success(
          "This SmartTap card is already published.",
        );

        navigate(ROUTES.CARDS);
        return;
      }

      toast.error(
        "Publish this card from the editor using Publish & Preview so it can be saved to the backend.",
      );

      navigate(ROUTES.CREATE_CARD);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="dashboard-page card-preview-page">
      <header className="card-preview-page__header">
        <div className="card-preview-page__header-left">
          <SmartButton
            type="button"
            variant="secondary"
            size="md"
            leftIcon={
              <ArrowLeft
                size={18}
                aria-hidden="true"
              />
            }
            onClick={() =>
              navigate(ROUTES.CREATE_CARD)
            }
          >
            Back to Editor
          </SmartButton>

          <div>
            <span className="dashboard-page__eyebrow">
              <Sparkles
                size={15}
                aria-hidden="true"
              />
              Publish and preview
            </span>

            <h1 className="dashboard-page__title">
              Review Your Smart Card
            </h1>

            <p className="dashboard-page__description">
              Check every detail, test each
              action and publish your premium
              SmartTap identity when it is
              ready.
            </p>
          </div>
        </div>

        <div className="card-preview-page__header-actions">
          <span
            className={
              isPublished
                ? "card-preview-page__status card-preview-page__status--published"
                : "card-preview-page__status"
            }
          >
            <CheckCircle2
              size={16}
              aria-hidden="true"
            />
            {isPublished
              ? "Published"
              : "Ready to publish"}
          </span>

          <SmartButton
            type="button"
            variant="secondary"
            size="md"
            leftIcon={
              <Edit3
                size={18}
                aria-hidden="true"
              />
            }
            onClick={() =>
              navigate(ROUTES.CREATE_CARD)
            }
          >
            Edit Card
          </SmartButton>

          <SmartButton
            type="button"
            variant="arrow"
            size="md"
            rightIcon={
              <ArrowRight
                size={18}
                aria-hidden="true"
              />
            }
            loading={isPublishing}
            onClick={() => {
              void handlePublish();
            }}
          >
            {isPublished
              ? "Back to My Cards"
              : "Publish Card"}
          </SmartButton>
        </div>
      </header>

      {isLoadingCard && (
        <section
          className="dashboard-surface"
          style={{
            marginBottom: "18px",
            padding: "16px 18px",
          }}
        >
          Loading real SmartTap card data...
        </section>
      )}

      {loadError && (
        <section
          className="dashboard-surface"
          style={{
            marginBottom: "18px",
            padding: "16px 18px",
          }}
        >
          <strong>
            Unable to load card
          </strong>

          <p>
            {loadError}
          </p>
        </section>
      )}

      <div className="card-preview-page__layout">
        <section className="card-preview-page__main">
          <article
            className={`card-preview-page__hero card-preview-page__hero--${card.theme}`}
          >
            <div className="card-preview-page__hero-grid" />

            <header className="card-preview-page__brand">
              <span>
                <Wifi
                  size={21}
                  aria-hidden="true"
                />
              </span>

              <div>
                <strong>SmartTap</strong>
                <small>
                  Powered by AiGONIC
                </small>
              </div>

              <span className="card-preview-page__verified">
                <BadgeCheck
                  size={16}
                  aria-hidden="true"
                />
                Verified
              </span>
            </header>

            <div className="card-preview-page__identity">
              <div className="card-preview-page__avatar">
                {card.profileImage ? (
                  <img
                    src={card.profileImage}
                    alt={card.fullName}
                  />
                ) : (
                  <span>
                    {getInitials(card.fullName)}
                  </span>
                )}
              </div>

              <div>
                <h2>{card.fullName}</h2>
                <p>{card.designation}</p>
                <strong>
                  {card.companyName}
                </strong>

                {card.professionalBio && (
                  <small>
                    {card.professionalBio}
                  </small>
                )}
              </div>
            </div>

            <div className="card-preview-page__hero-actions">
              <SmartButton
                type="button"
                variant="secondary"
                size="md"
                leftIcon={
                  <UserPlus
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={handleSaveContact}
              >
                Save Contact
              </SmartButton>

              <SmartButton
                type="button"
                variant="outline"
                size="md"
                leftIcon={
                  <Share2
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={() => {
                  void handleShare();
                }}
              >
                Share Card
              </SmartButton>
            </div>

            <footer className="card-preview-page__hero-footer">
              <span>
                <RadioTower
                  size={17}
                  aria-hidden="true"
                />
                {card.enableNfc
                  ? "NFC Active"
                  : "NFC Disabled"}
              </span>

              <span>
                <ShieldCheck
                  size={17}
                  aria-hidden="true"
                />
                Secure Profile
              </span>

              <span>
                <QrCode
                  size={17}
                  aria-hidden="true"
                />
                Dynamic QR
              </span>
            </footer>
          </article>

          <section className="card-preview-page__section dashboard-surface">
            <header className="card-preview-page__section-header">
              <div>
                <span>Quick actions</span>
                <h2>
                  Connect in one tap
                </h2>
                <p>
                  Review the live contact actions
                  loaded from your SmartTap backend.
                </p>
              </div>
            </header>

            <div className="card-preview-page__quick-grid">
              {quickActions.length > 0 ? (
                quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <a
                      key={action.label}
                      href={action.href}
                      target={
                        action.href.startsWith(
                          "http",
                        )
                          ? "_blank"
                          : undefined
                      }
                      rel="noreferrer"
                      className="card-preview-page__quick-action"
                    >
                      <span>
                        <Icon
                          size={21}
                          aria-hidden="true"
                        />
                      </span>

                      <strong>
                        {action.label}
                      </strong>

                      <ExternalLink
                        size={16}
                        aria-hidden="true"
                      />
                    </a>
                  );
                })
              ) : (
                <div className="card-preview-page__empty">
                  <Phone
                    size={24}
                    aria-hidden="true"
                  />
                  <strong>
                    No contact actions yet
                  </strong>
                  <p>
                    Add phone, email, website or
                    address in the editor.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="card-preview-page__section dashboard-surface">
            <header className="card-preview-page__section-header">
              <div>
                <span>Professional profile</span>
                <h2>
                  Identity and business details
                </h2>
              </div>
            </header>

            <div className="card-preview-page__details-grid">
              <article>
                <span>
                  <UserRound size={20} />
                </span>
                <div>
                  <small>Full name</small>
                  <strong>
                    {card.fullName}
                  </strong>
                </div>
              </article>

              <article>
                <span>
                  <Building2 size={20} />
                </span>
                <div>
                  <small>Company</small>
                  <strong>
                    {card.companyName}
                  </strong>
                </div>
              </article>

              <article>
                <span>
                  <Mail size={20} />
                </span>
                <div>
                  <small>Email</small>
                  <strong>
                    {card.email ||
                      "Not provided"}
                  </strong>
                </div>
              </article>

              <article>
                <span>
                  <Phone size={20} />
                </span>
                <div>
                  <small>Phone</small>
                  <strong>
                    {card.phone ||
                      "Not provided"}
                  </strong>
                </div>
              </article>
            </div>
          </section>

          <section className="card-preview-page__section dashboard-surface">
            <header className="card-preview-page__section-header">
              <div>
                <span>Social presence</span>
                <h2>
                  Public social channels
                </h2>
              </div>
            </header>

            <div className="card-preview-page__social-grid">
              {socialLinks.length > 0 ? (
                socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={normalizeUrl(
                      item.value,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      {item.label.charAt(0)}
                    </span>

                    <div>
                      <strong>
                        {item.label}
                      </strong>
                      <small>
                        Open profile
                      </small>
                    </div>

                    <ExternalLink
                      size={16}
                      aria-hidden="true"
                    />
                  </a>
                ))
              ) : (
                <div className="card-preview-page__empty">
                  <Globe2
                    size={24}
                    aria-hidden="true"
                  />
                  <strong>
                    No social links yet
                  </strong>
                  <p>
                    Add social profiles from the
                    editor.
                  </p>
                </div>
              )}
            </div>
          </section>
        </section>

        <aside className="card-preview-page__sidebar">
          <div className="card-preview-page__sidebar-sticky">
            <section className="card-preview-page__qr-card dashboard-surface">
              <header>
                <span>
                  <QrCode
                    size={21}
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <small>Dynamic QR</small>
                  <strong>
                    Scan to open profile
                  </strong>
                </div>
              </header>

              <div className="card-preview-page__qr-visual">
                <div className="card-preview-page__qr-pattern">
                  {Array.from({
                    length: 81,
                  }).map((_, index) => (
                    <i
                      key={index}
                      className={
                        index % 3 === 0 ||
                        index % 7 === 0 ||
                        index % 11 === 0
                          ? "card-preview-page__qr-dot card-preview-page__qr-dot--active"
                          : "card-preview-page__qr-dot"
                      }
                    />
                  ))}
                </div>

                <span>
                  <RadioTower
                    size={25}
                    aria-hidden="true"
                  />
                </span>
              </div>

              <div className="card-preview-page__public-url">
                <Globe2
                  size={18}
                  aria-hidden="true"
                />
                <span>{publicUrl}</span>

                <button
                  type="button"
                  aria-label="Copy public URL"
                  onClick={() => {
                    void handleCopyLink();
                  }}
                >
                  <Copy
                    size={17}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="card-preview-page__qr-actions">
                <SmartButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={
                    <Download
                      size={17}
                      aria-hidden="true"
                    />
                  }
                  onClick={() =>
                    toast(
                      "QR download will connect to the production QR service.",
                    )
                  }
                >
                  Download QR
                </SmartButton>

                <SmartButton
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={
                    <Share2
                      size={17}
                      aria-hidden="true"
                    />
                  }
                  onClick={() => {
                    void handleShare();
                  }}
                >
                  Share
                </SmartButton>
              </div>
            </section>

            <section className="card-preview-page__publish-card dashboard-surface">
              <span className="card-preview-page__publish-icon">
                <ShieldCheck
                  size={24}
                  aria-hidden="true"
                />
              </span>

              <div>
                <small>Final confirmation</small>
                <h2>
                  Ready to publish?
                </h2>
                <p>
                  This preview reflects the
                  SmartTap card stored in your
                  backend workspace.
                </p>
              </div>

              <div className="card-preview-page__publish-checks">
                <span>
                  <CheckCircle2 size={17} />
                  Contact details reviewed
                </span>

                <span>
                  <CheckCircle2 size={17} />
                  Card design confirmed
                </span>

                <span>
                  <CheckCircle2 size={17} />
                  Smart features configured
                </span>
              </div>

              <SmartButton
                type="button"
                variant="arrow"
                size="lg"
                fullWidth
                rightIcon={
                  <ArrowRight
                    size={19}
                    aria-hidden="true"
                  />
                }
                loading={isPublishing}
                onClick={() => {
                  void handlePublish();
                }}
              >
                {isPublished
                  ? "Back to My Cards"
                  : "Publish Smart Card"}
              </SmartButton>

              <SmartButton
                type="button"
                variant="secondary"
                size="md"
                fullWidth
                leftIcon={
                  <Save
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={() =>
                  toast.success(
                    "Current preview remains safely stored.",
                  )
                }
              >
                Keep as Draft
              </SmartButton>
            </section>

            {card.enableMeetingButton && (
              <section className="card-preview-page__meeting-card">
                <span>
                  <CalendarDays
                    size={22}
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <strong>
                    Meeting booking enabled
                  </strong>
                  <small>
                    Visitors can schedule a
                    meeting from this profile.
                  </small>
                </div>
              </section>
            )}
          </div>
        </aside>
      </div>

      <div className="card-preview-page__mobile-actions">
        <SmartButton
          type="button"
          variant="secondary"
          size="md"
          leftIcon={<Edit3 size={18} />}
          onClick={() =>
            navigate(ROUTES.CREATE_CARD)
          }
        >
          Edit
        </SmartButton>

        <SmartButton
          type="button"
          variant="arrow"
          size="md"
          rightIcon={
            <ArrowRight size={18} />
          }
          loading={isPublishing}
          onClick={() => {
            void handlePublish();
          }}
        >
          Publish
        </SmartButton>
      </div>
    </div>
  );
}