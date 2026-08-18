import {
  Building2,
  Copy,
  Download,
  ExternalLink,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Share2,
  ShieldCheck,
  UserPlus,
  Wifi,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  getPublicSmartTapCard,
  type PublicSmartTapCard,
} from "../../services/api/publicCardApi";

import "./PublicCardPage.css";

function normalizeUrl(value?: string | null): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function getInitials(name?: string | null): string {
  if (!name) return "ST";
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (words.length === 0) return "ST";
  return words
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function themeClass(theme?: string | null): string {
  const normalized = (theme || "indigo").toLowerCase();

  if (normalized === "ocean" || normalized === "blue") {
    return "public-card-page--ocean";
  }

  if (normalized === "emerald") {
    return "public-card-page--emerald";
  }

  if (normalized === "sunset" || normalized === "orange") {
    return "public-card-page--sunset";
  }

  if (normalized === "midnight") {
    return "public-card-page--midnight";
  }

  return "public-card-page--indigo";
}

function createVCard(card: PublicSmartTapCard): string {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    card.full_name ? `FN:${card.full_name}` : "",
    card.company_name ? `ORG:${card.company_name}` : "",
    card.designation ? `TITLE:${card.designation}` : "",
    card.phone ? `TEL;TYPE=CELL:${card.phone}` : "",
    card.email ? `EMAIL:${card.email}` : "",
    card.website ? `URL:${normalizeUrl(card.website)}` : "",
    card.address ? `ADR;TYPE=WORK:;;${card.address};;;;` : "",
    card.bio ? `NOTE:${card.bio}` : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\n");
}

export function PublicCardPage() {
  const { slug } = useParams<{ slug: string }>();

  const [card, setCard] = useState<PublicSmartTapCard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCard() {
      if (!slug) {
        setError("Invalid SmartTap profile link.");
        setIsLoading(false);
        return;
      }

      try {
        setError("");
        const data = await getPublicSmartTapCard(slug);

        if (isMounted) {
          setCard(data);
        }
      } catch (loadError) {
        console.error("Unable to load public SmartTap card:", loadError);

        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load SmartTap profile.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadCard();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const publicUrl = window.location.href;

  const socialLinks = useMemo(() => {
    if (!card) return [];

    return [
      { label: "LinkedIn", value: card.linkedin },
      { label: "GitHub", value: card.github },
      { label: "Instagram", value: card.instagram },
      { label: "Facebook", value: card.facebook },
      { label: "YouTube", value: card.youtube },
    ].filter((item) => Boolean(item.value?.trim()));
  }, [card]);

  const handleSaveContact = () => {
    if (!card) return;

    const vCard = createVCard(card);

    const blob = new Blob([vCard], {
      type: "text/vcard;charset=utf-8",
    });

    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = objectUrl;
    anchor.download = `${
      card.full_name?.trim().replace(/\s+/g, "-") ||
      "smarttap-contact"
    }.vcf`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);

    toast.success("Contact saved.");
  };

  const handleShare = async () => {
    if (!card) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: card.card_name,
          text: `View ${card.full_name || "this"} SmartTap profile`,
          url: publicUrl,
        });
        return;
      }

      await navigator.clipboard.writeText(publicUrl);
      toast.success("Profile link copied.");
    } catch (shareError) {
      if (
        shareError instanceof DOMException &&
        shareError.name === "AbortError"
      ) {
        return;
      }

      toast.error("Unable to share profile.");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success("Profile URL copied.");
    } catch {
      toast.error("Unable to copy URL.");
    }
  };

  if (isLoading) {
    return (
      <main className="public-card-page public-card-page--indigo public-card-page__loading">
        <div className="public-card-page__loading-spinner" />
      </main>
    );
  }

  if (error || !card) {
    return (
      <main className="public-card-page public-card-page--indigo public-card-page--unavailable">
        <section className="public-card-page__unavailable-card">
          <span>
            <ShieldCheck size={32} />
          </span>

          <small>SmartTap Profile</small>

          <h1>This profile is unavailable</h1>

          <p>
            {error || "This SmartTap profile could not be found."}
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className={`public-card-page ${themeClass(card.theme)}`}>
      <div className="public-card-page__background-grid" />
      <div className="public-card-page__orb public-card-page__orb--one" />
      <div className="public-card-page__orb public-card-page__orb--two" />

      <header className="public-card-page__topbar">
        <div className="public-card-page__brand">
          <span>
            <Wifi size={22} />
          </span>

          <div>
            <strong>SmartTap</strong>
            <small>Powered by AiGONIC</small>
          </div>
        </div>

        <div className="public-card-page__topbar-actions">
          <span>
            <ShieldCheck size={15} />
            Verified Profile
          </span>

          <button
            type="button"
            onClick={() => {
              void handleShare();
            }}
            aria-label="Share profile"
          >
            <Share2 size={18} />
          </button>
        </div>
      </header>

      <section className="public-card-page__layout">
        <div className="public-card-page__profile-column">
          <article className="public-card-page__hero-card">
            <div className="public-card-page__hero-grid" />

            <div className="public-card-page__profile-head">
              <div className="public-card-page__avatar-shell">
                <div className="public-card-page__avatar">
                  {card.profile_image ? (
                    <img
                      src={card.profile_image}
                      alt={card.full_name || "SmartTap profile"}
                    />
                  ) : (
                    <span>{getInitials(card.full_name)}</span>
                  )}
                </div>

                <i>
                  <ShieldCheck size={18} />
                </i>
              </div>

              <div className="public-card-page__identity">
                <span>Professional Identity</span>

                <h1>{card.full_name || "SmartTap User"}</h1>

                {card.designation && <p>{card.designation}</p>}

                {card.company_name && (
                  <strong>
                    <Building2 size={16} />
                    {card.company_name}
                  </strong>
                )}
              </div>
            </div>

            {card.bio && (
              <p className="public-card-page__bio">
                {card.bio}
              </p>
            )}

            <div className="public-card-page__primary-actions">
              <button type="button" onClick={handleSaveContact}>
                <UserPlus size={18} />
                Save Contact
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleShare();
                }}
              >
                <Share2 size={18} />
                Share Profile
              </button>
            </div>

            <div className="public-card-page__trust-row">
              <span>
                <ShieldCheck size={14} />
                Verified
              </span>

              <span>
                <Wifi size={14} />
                SmartTap Enabled
              </span>

              <span>{card.total_views} Views</span>
              <span>{card.total_taps} Taps</span>
              <span>{card.total_shares} Shares</span>
            </div>
          </article>

          <section className="public-card-page__surface">
            <header>
              <span>Connect</span>
              <h2>Reach me instantly</h2>
            </header>

            <div className="public-card-page__quick-grid">
              {card.phone && (
                <a href={`tel:${card.phone}`}>
                  <span>
                    <Phone size={20} />
                  </span>
                  <strong>Call</strong>
                  <ExternalLink size={15} />
                </a>
              )}

              {card.email && (
                <a href={`mailto:${card.email}`}>
                  <span>
                    <Mail size={20} />
                  </span>
                  <strong>Email</strong>
                  <ExternalLink size={15} />
                </a>
              )}

              {card.whatsapp && (
                <a
                  href={`https://wa.me/${card.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>
                    <MessageCircle size={20} />
                  </span>
                  <strong>WhatsApp</strong>
                  <ExternalLink size={15} />
                </a>
              )}

              {card.website && (
                <a
                  href={normalizeUrl(card.website)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>
                    <Globe2 size={20} />
                  </span>
                  <strong>Website</strong>
                  <ExternalLink size={15} />
                </a>
              )}

              {(card.map_url || card.address) && (
                <a
                  href={
                    card.map_url
                      ? normalizeUrl(card.map_url)
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          card.address || "",
                        )}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>
                    <MapPin size={20} />
                  </span>
                  <strong>Location</strong>
                  <ExternalLink size={15} />
                </a>
              )}
            </div>
          </section>

          {socialLinks.length > 0 && (
            <section className="public-card-page__surface">
              <header>
                <span>Social</span>
                <h2>Connect online</h2>
              </header>

              <div className="public-card-page__social-grid">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={normalizeUrl(social.value)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      {social.label.charAt(0).toUpperCase()}
                    </span>

                    <div>
                      <strong>{social.label}</strong>
                      <small>Open profile</small>
                    </div>

                    <ExternalLink size={15} />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="public-card-page__side-column">
          <section className="public-card-page__qr-card">
            <header>
              <span>
                <QrCode size={20} />
              </span>

              <div>
                <small>Smart Connect</small>
                <strong>Scan & Share</strong>
              </div>
            </header>

            <div className="public-card-page__qr-visual">
              {card.qr_image ? (
                <img
                  src={card.qr_image}
                  alt="SmartTap QR code"
                />
              ) : (
                <QrCode size={96} />
              )}
            </div>

            <div className="public-card-page__link-box">
              <Globe2 size={17} />

              <span>{publicUrl}</span>

              <button
                type="button"
                onClick={() => {
                  void handleCopy();
                }}
                aria-label="Copy profile URL"
              >
                <Copy size={17} />
              </button>
            </div>

            {card.qr_image && (
              <a
                href={card.qr_image}
                download
                style={{
                  display: "inline-flex",
                  marginTop: "14px",
                  alignItems: "center",
                  gap: "7px",
                  color: "var(--public-accent)",
                  fontWeight: 900,
                  textDecoration: "none",
                }}
              >
                <Download size={17} />
                Download QR
              </a>
            )}
          </section>

          {(card.company_name ||
            card.company_email ||
            card.company_phone ||
            card.company_website) && (
            <section className="public-card-page__security-card">
              <Building2 size={23} />

              <div>
                <strong>{card.company_name || "Organization"}</strong>

                <small>
                  {card.company_email ||
                    card.company_phone ||
                    card.company_website ||
                    "Verified SmartTap organization"}
                </small>
              </div>
            </section>
          )}

          <section className="public-card-page__security-card">
            <ShieldCheck size={23} />

            <div>
              <strong>Secure SmartTap Profile</strong>

              <small>
                This public profile is served directly from the
                SmartTap backend.
              </small>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
