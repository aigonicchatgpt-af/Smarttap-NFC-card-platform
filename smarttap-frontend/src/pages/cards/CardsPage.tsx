import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  Filter,
  MoreHorizontal,
  Pencil,
  Plus,
  QrCode,
  RadioTower,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  UsersRound,
  Wifi,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { SmartSelect } from "../../components/ui/SmartSelect";
import { ROUTES } from "../../constants/routes";

import {
  deleteSmartTapCardById,
  getMySmartTapCards,
  toggleSmartTapCardById,
  type SmartTapCard as BackendSmartTapCard,
} from "../../services/api/cardApi";

import { getMyCompany } from "../../services/api/companyApi";
import { getMyProfile } from "../../services/api/profileApi";

import "./CardsPage.css";

type CardStatus = "active" | "draft" | "disabled";

type SmartCard = {
  id: string;
  cardName: string;
  ownerName: string;
  designation: string;
  companyName: string;
  status: CardStatus;
  theme: "indigo" | "blue" | "emerald" | "orange";
  profileViews: number;
  nfcTaps: number;
  qrScans: number;
  leadsCaptured: number;
  lastUpdated: string;
  publicSlug: string;
};

type CardStatusFilter = "all" | CardStatus;

type SavedCardDraft = {
  id: string;
  createdAt: string;
  updatedAt: string;
  profileImage: string;
  form: {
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
    theme: "indigo" | "ocean" | "emerald" | "sunset" | "midnight";
    enableNfc: boolean;
    enableQr: boolean;
    enableLeadCapture: boolean;
    enableMeetingButton: boolean;
  };
};


const CARD_DRAFTS_STORAGE_KEY = "smarttap.cardDrafts";

const STATUS_OPTIONS: Array<{
  value: CardStatusFilter;
  label: string;
}> = [
  {
    value: "all",
    label: "All cards",
  },
  {
    value: "active",
    label: "Active",
  },
  {
    value: "draft",
    label: "Draft",
  },
  {
    value: "disabled",
    label: "Disabled",
  },
];

function convertDraftTheme(
  theme: SavedCardDraft["form"]["theme"],
): SmartCard["theme"] {
  if (theme === "ocean") return "blue";
  if (theme === "emerald") return "emerald";
  if (theme === "sunset") return "orange";
  return "indigo";
}

function convertBackendTheme(theme: string): SmartCard["theme"] {
  const value = (theme || "").toLowerCase();
  if (value === "ocean" || value === "blue") return "blue";
  if (value === "emerald") return "emerald";
  if (value === "sunset" || value === "orange") return "orange";
  return "indigo";
}

function formatUpdatedAt(value?: string | null): string {
  if (!value) return "Recently";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function readSavedDrafts(): SavedCardDraft[] {
  try {
    const storedValue = window.localStorage.getItem(
      CARD_DRAFTS_STORAGE_KEY,
    );

    if (!storedValue) return [];

    const parsedValue: unknown = JSON.parse(storedValue);
    return Array.isArray(parsedValue)
      ? (parsedValue as SavedCardDraft[])
      : [];
  } catch (error) {
    console.error("Unable to read saved card drafts:", error);
    return [];
  }
}

function writeSavedDrafts(drafts: SavedCardDraft[]): void {
  window.localStorage.setItem(
    CARD_DRAFTS_STORAGE_KEY,
    JSON.stringify(drafts),
  );
}




function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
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
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function getStatusLabel(status: CardStatus): string {
  if (status === "active") {
    return "Active";
  }

  if (status === "draft") {
    return "Draft";
  }

  return "Disabled";
}

function CardsPageSkeleton() {
  return (
    <div
      className="cards-page__skeleton-grid"
      aria-label="Loading smart cards"
      aria-busy="true"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <article
          key={index}
          className="cards-page__skeleton-card"
        >
          <span className="cards-page__skeleton-line cards-page__skeleton-line--badge" />

          <div className="cards-page__skeleton-profile">
            <span className="cards-page__skeleton-avatar" />

            <div>
              <span className="cards-page__skeleton-line cards-page__skeleton-line--title" />
              <span className="cards-page__skeleton-line cards-page__skeleton-line--subtitle" />
            </div>
          </div>

          <span className="cards-page__skeleton-line cards-page__skeleton-line--wide" />

          <div className="cards-page__skeleton-metrics">
            <span />
            <span />
            <span />
          </div>

          <span className="cards-page__skeleton-line cards-page__skeleton-line--button" />
        </article>
      ))}
    </div>
  );
}

export function CardsPage() {
  const navigate = useNavigate();

  const menuRef = useRef<HTMLDivElement | null>(null);

  const [cards, setCards] = useState<SmartCard[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<CardStatusFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeMenuCardId, setActiveMenuCardId] =
    useState<string | null>(null);

  const loadCards = async ({
    showRefreshState = false,
  }: {
    showRefreshState?: boolean;
  } = {}) => {
    if (showRefreshState) setIsRefreshing(true);
    else setIsLoading(true);

    setErrorMessage("");

    try {
      const [
        savedDrafts,
        backendCards,
        company,
        profile,
      ] = await Promise.all([
        Promise.resolve(readSavedDrafts()),
        getMySmartTapCards(),
        getMyCompany(),
        getMyProfile(),
      ]);

      const draftCards: SmartCard[] = savedDrafts.map((draft) => ({
        id: draft.id,
        cardName: draft.form.cardName.trim() || "Untitled Smart Card",
        ownerName: draft.form.fullName.trim() || "Card Owner",
        designation: draft.form.designation.trim() || "Professional",
        companyName: draft.form.companyName.trim() || "Organization",
        status: "draft",
        theme: convertDraftTheme(draft.form.theme),
        profileViews: 0,
        nfcTaps: 0,
        qrScans: 0,
        leadsCaptured: 0,
        lastUpdated: formatUpdatedAt(draft.updatedAt),
        publicSlug: "",
      }));

      const publishedCards: SmartCard[] = backendCards.map(
        (backendCard: BackendSmartTapCard) => ({
          id: String(backendCard.id),
          cardName: backendCard.card_name,
          ownerName: profile?.full_name || "Card Owner",
          designation: profile?.designation || "Professional",
          companyName: company?.company_name || "Organization",
          status: backendCard.is_active ? "active" : "disabled",
          theme: convertBackendTheme(backendCard.theme),
          profileViews: backendCard.total_views ?? 0,
          nfcTaps: backendCard.total_taps ?? 0,
          qrScans: backendCard.total_shares ?? 0,
          leadsCaptured: 0,
          lastUpdated: formatUpdatedAt(backendCard.updated_at),
          publicSlug: backendCard.slug,
        }),
      );

      setCards([...publishedCards, ...draftCards]);
    } catch (error) {
      console.error("Smart cards loading failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "SmartTap cards could not be loaded.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadCards();

    const syncCards = () => { void loadCards(); };
    window.addEventListener("storage", syncCards);
    window.addEventListener("focus", syncCards);

    return () => {
      window.removeEventListener("storage", syncCards);
      window.removeEventListener("focus", syncCards);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setActiveMenuCardId(null);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, []);

  const filteredCards = useMemo(() => {
    const normalizedSearch = searchQuery
      .trim()
      .toLowerCase();

    return cards.filter((card) => {
      const matchesStatus =
        statusFilter === "all" ||
        card.status === statusFilter;

      const searchableContent = [
        card.cardName,
        card.ownerName,
        card.designation,
        card.companyName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        searchableContent.includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [cards, searchQuery, statusFilter]);

  const cardSummary = useMemo(() => {
    return {
      total: cards.length,
      active: cards.filter(
        (card) => card.status === "active",
      ).length,
      totalViews: cards.reduce(
        (total, card) => total + card.profileViews,
        0,
      ),
      totalLeads: cards.reduce(
        (total, card) => total + card.leadsCaptured,
        0,
      ),
    };
  }, [cards]);

  const hasFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all";

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  const handlePreviewCard = (card: SmartCard) => {
    if (card.status === "draft") {
      navigate(
        `${ROUTES.CREATE_CARD}?draftId=${encodeURIComponent(
          card.id,
        )}`,
      );
      return;
    }

    if (!card.publicSlug) {
      toast.error(
        "Public card link is not available.",
      );
      return;
    }

    navigate(
      `/card/${encodeURIComponent(
        card.publicSlug,
      )}`,
    );
  };

  const handleEditCard = (card: SmartCard) => {
    if (card.status === "draft") {
      navigate(
        `${ROUTES.CREATE_CARD}?draftId=${encodeURIComponent(
          card.id,
        )}`,
      );
      return;
    }

    navigate(
      `${ROUTES.CREATE_CARD}?mode=edit&cardId=${encodeURIComponent(
        card.id,
      )}`,
    );
  };

  const handleDuplicateCard = (card: SmartCard) => {
    setActiveMenuCardId(null);

    if (card.status !== "draft") {
      toast.error("Published-card duplication needs the backend API.");
      return;
    }

    const drafts = readSavedDrafts();
    const sourceDraft = drafts.find(
      (draft) => draft.id === card.id,
    );

    if (!sourceDraft) {
      toast.error("The saved draft could not be found.");
      return;
    }

    const now = new Date().toISOString();
    const duplicatedDraft: SavedCardDraft = {
      ...sourceDraft,
      id: `draft-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
      form: {
        ...sourceDraft.form,
        cardName: `${sourceDraft.form.cardName || "Untitled Smart Card"} Copy`,
      },
    };

    writeSavedDrafts([duplicatedDraft, ...drafts]);
    loadCards();
    toast.success("Draft duplicated successfully.");
  };

  const handleShareCard = async (
    card: SmartCard,
  ) => {
    setActiveMenuCardId(null);

    if (card.status === "draft") {
      toast.error("Publish this draft before sharing it.");
      return;
    }

    const publicUrl = `${window.location.origin}/card/${card.publicSlug}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: card.cardName,
          text: `View ${card.ownerName}'s SmartTap card`,
          url: publicUrl,
        });

        return;
      }

      await navigator.clipboard.writeText(publicUrl);

      toast.success(
        "Public card link copied securely.",
      );
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return;
      }

      toast.error(
        "Unable to share the card right now.",
      );
    }
  };

  const handleDisableCard = async (
    card: SmartCard,
  ) => {
    setActiveMenuCardId(null);

    if (card.status === "draft") {
      toast.error("Publish this draft before changing its status.");
      return;
    }

    const cardId = Number(card.id);
    if (!Number.isInteger(cardId)) {
      toast.error("Invalid SmartTap card id.");
      return;
    }

    try {
      const updatedCard = await toggleSmartTapCardById(cardId);

      setCards((currentCards) =>
        currentCards.map((currentCard) =>
          currentCard.id === card.id
            ? {
                ...currentCard,
                status: updatedCard.is_active ? "active" : "disabled",
                lastUpdated: formatUpdatedAt(updatedCard.updated_at),
              }
            : currentCard,
        ),
      );

      toast.success(
        updatedCard.is_active
          ? "Smart card activated."
          : "Smart card disabled.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to change card status.",
      );
    }
  };

  const handleDeleteCard = async (
    card: SmartCard,
  ) => {
    setActiveMenuCardId(null);

    const shouldDelete = window.confirm(
      `Delete "${card.cardName}"?`,
    );

    if (!shouldDelete) return;

    try {
      if (card.status === "draft") {
        const nextDrafts = readSavedDrafts().filter(
          (draft) => draft.id !== card.id,
        );
        writeSavedDrafts(nextDrafts);
      } else {
        const cardId = Number(card.id);
        if (!Number.isInteger(cardId)) {
          throw new Error("Invalid SmartTap card id.");
        }
        await deleteSmartTapCardById(cardId);
      }

      setCards((currentCards) =>
        currentCards.filter(
          (currentCard) => currentCard.id !== card.id,
        ),
      );

      toast.success(
        card.status === "draft"
          ? "Saved draft deleted."
          : "Smart card disabled.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete this card.",
      );
    }
  };

  return (
    <div className="dashboard-page cards-page">
      <header className="dashboard-page__header cards-page__header">
        <div className="dashboard-page__heading">
          <span className="dashboard-page__eyebrow">
            <Sparkles
              size={15}
              aria-hidden="true"
            />

            Digital identity workspace
          </span>

          <h1 className="dashboard-page__title">
            My Smart Cards
          </h1>

          <p className="dashboard-page__description">
            Create, manage and measure your NFC and
            QR-powered professional identities from one
            secure SmartTap workspace.
          </p>
        </div>

        <div className="dashboard-page__actions">
          <SmartButton
            type="button"
            size="md"
            variant="secondary"
            leftIcon={
              <RefreshCw
                size={18}
                className={
                  isRefreshing
                    ? "cards-page__refresh-icon cards-page__refresh-icon--active"
                    : "cards-page__refresh-icon"
                }
                aria-hidden="true"
              />
            }
            disabled={isRefreshing}
            onClick={() => {
              void loadCards({
                showRefreshState: true,
              });
            }}
          >
            {isRefreshing
              ? "Refreshing..."
              : "Refresh"}
          </SmartButton>

          <SmartButton
            type="button"
            size="md"
            variant="arrow"
            leftIcon={
              <Plus
                size={19}
                aria-hidden="true"
              />
            }
            onClick={() => {
              navigate(ROUTES.CREATE_CARD);
            }}
          >
            Create smart card
          </SmartButton>
        </div>
      </header>

      <section
        className="cards-page__summary-grid"
        aria-label="Smart card summary"
      >
        <article className="cards-page__summary-card cards-page__summary-card--indigo">
          <div className="cards-page__summary-icon">
            <CreditCard
              size={23}
              aria-hidden="true"
            />
          </div>

          <div>
            <span>Total smart cards</span>
            <strong>{cardSummary.total}</strong>
          </div>
        </article>

        <article className="cards-page__summary-card cards-page__summary-card--green">
          <div className="cards-page__summary-icon">
            <CheckCircle2
              size={23}
              aria-hidden="true"
            />
          </div>

          <div>
            <span>Active cards</span>
            <strong>{cardSummary.active}</strong>
          </div>
        </article>

        <article className="cards-page__summary-card cards-page__summary-card--blue">
          <div className="cards-page__summary-icon">
            <Eye
              size={23}
              aria-hidden="true"
            />
          </div>

          <div>
            <span>Profile views</span>
            <strong>
              {formatNumber(cardSummary.totalViews)}
            </strong>
          </div>
        </article>

        <article className="cards-page__summary-card cards-page__summary-card--orange">
          <div className="cards-page__summary-icon">
            <UsersRound
              size={23}
              aria-hidden="true"
            />
          </div>

          <div>
            <span>Leads captured</span>
            <strong>
              {formatNumber(cardSummary.totalLeads)}
            </strong>
          </div>
        </article>
      </section>

      <section className="cards-page__toolbar dashboard-surface">
        <div className="cards-page__search">
          <Search
            size={20}
            aria-hidden="true"
          />

          <input
            type="search"
            placeholder="Search cards, owners or companies..."
            aria-label="Search smart cards"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
            }}
          />

          {searchQuery && (
            <button
              type="button"
              aria-label="Clear card search"
              onClick={() => {
                setSearchQuery("");
              }}
            >
              <X
                size={18}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <div className="cards-page__filter">
          <SmartSelect
            ariaLabel="Filter smart cards by status"
            value={statusFilter}
            leftIcon={
              <Filter size={18} aria-hidden="true" />
            }
            options={STATUS_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
              description:
                option.value === "all"
                  ? "View every smart card"
                  : option.value === "active"
                    ? "Published and currently active"
                    : option.value === "draft"
                      ? "Saved cards still being edited"
                      : "Cards currently turned off",
            }))}
            onChange={(value) => {
              setStatusFilter(value as CardStatusFilter);
            }}
          />
        </div>

        <div className="cards-page__result-count">
          <strong>{filteredCards.length}</strong>
          <span>
            {filteredCards.length === 1
              ? "card"
              : "cards"}
          </span>
        </div>
      </section>

      {isLoading ? (
        <CardsPageSkeleton />
      ) : errorMessage ? (
        <section
          className="cards-page__state cards-page__state--error dashboard-surface"
          role="alert"
        >
          <div className="cards-page__state-icon">
            <Wifi
              size={32}
              aria-hidden="true"
            />
          </div>

          <span>Connection issue</span>

          <h2>Smart cards could not be loaded</h2>

          <p>{errorMessage}</p>

          <SmartButton
            type="button"
            size="md"
            leftIcon={
              <RefreshCw
                size={18}
                aria-hidden="true"
              />
            }
            onClick={() => {
              void loadCards();
            }}
          >
            Try again
          </SmartButton>
        </section>
      ) : filteredCards.length === 0 ? (
        <section className="cards-page__state dashboard-surface">
          <div className="cards-page__empty-visual">
            <div className="cards-page__empty-orbit cards-page__empty-orbit--one" />
            <div className="cards-page__empty-orbit cards-page__empty-orbit--two" />

            <div className="cards-page__empty-card">
              <span className="cards-page__empty-card-logo">
                <RadioTower
                  size={25}
                  aria-hidden="true"
                />
              </span>

              <span className="cards-page__empty-card-lines">
                <i />
                <i />
                <i />
              </span>

              <QrCode
                size={27}
                aria-hidden="true"
              />
            </div>
          </div>

          {hasFilters ? (
            <>
              <span>No matching cards</span>

              <h2>
                We could not find a matching smart card
              </h2>

              <p>
                Change your search or status filter to
                view other SmartTap cards.
              </p>

              <SmartButton
                type="button"
                size="md"
                variant="secondary"
                leftIcon={
                  <X
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={handleClearFilters}
              >
                Clear filters
              </SmartButton>
            </>
          ) : (
            <>
              <span>Your digital identity starts here</span>

              <h2>
                Create your first professional SmartTap
                card
              </h2>

              <p>
                Build a secure NFC and QR-powered
                professional profile. Real engagement
                metrics will appear here after your card
                becomes active.
              </p>

              <div className="cards-page__empty-benefits">
                <span>
                  <CheckCircle2
                    size={17}
                    aria-hidden="true"
                  />
                  Premium digital profile
                </span>

                <span>
                  <CheckCircle2
                    size={17}
                    aria-hidden="true"
                  />
                  NFC and dynamic QR support
                </span>

                <span>
                  <CheckCircle2
                    size={17}
                    aria-hidden="true"
                  />
                  Real lead and engagement analytics
                </span>
              </div>

              <SmartButton
                type="button"
                size="lg"
                leftIcon={
                  <Plus
                    size={19}
                    aria-hidden="true"
                  />
                }
                rightIcon={
                  <ArrowRight
                    size={19}
                    aria-hidden="true"
                  />
                }
                onClick={() => {
                  navigate(ROUTES.CREATE_CARD);
                }}
              >
                Create my first smart card
              </SmartButton>
            </>
          )}
        </section>
      ) : (
        <section
          className="cards-page__grid"
          aria-label="Smart cards"
        >
          {filteredCards.map((card) => (
            <article
              key={card.id}
              className={`smart-card-item smart-card-item--${card.theme}`}
            >
              <div className="smart-card-item__visual">
                <div className="smart-card-item__visual-grid" />

                <header className="smart-card-item__brand">
                  <span>
                    <RadioTower
                      size={19}
                      aria-hidden="true"
                    />
                  </span>

                  <strong>SmartTap</strong>

                  <i>
                    <Wifi
                      size={18}
                      aria-hidden="true"
                    />
                  </i>
                </header>

                <div className="smart-card-item__identity">
                  <span className="smart-card-item__avatar">
                    {getInitials(card.ownerName)}
                  </span>

                  <div>
                    <h2>{card.ownerName}</h2>
                    <p>{card.designation}</p>
                    <strong>
                      {card.companyName}
                    </strong>
                  </div>
                </div>

                <footer className="smart-card-item__visual-footer">
                  <span>{card.cardName}</span>

                  <QrCode
                    size={28}
                    aria-hidden="true"
                  />
                </footer>
              </div>

              <div className="smart-card-item__content">
                <div className="smart-card-item__content-header">
                  <div>
                    <span
                      className={`smart-card-item__status smart-card-item__status--${card.status}`}
                    >
                      <i />
                      {getStatusLabel(card.status)}
                    </span>

                    <h3>{card.cardName}</h3>

                    <p>
                      Updated {card.lastUpdated}
                    </p>
                  </div>

                  <div
                    ref={
                      activeMenuCardId === card.id
                        ? menuRef
                        : null
                    }
                    className="smart-card-item__menu-wrapper"
                  >
                    <button
                      type="button"
                      className="smart-card-item__menu-trigger"
                      aria-label={`Open actions for ${card.cardName}`}
                      aria-expanded={
                        activeMenuCardId === card.id
                      }
                      onClick={() => {
                        setActiveMenuCardId(
                          (currentCardId) =>
                            currentCardId === card.id
                              ? null
                              : card.id,
                        );
                      }}
                    >
                      <MoreHorizontal
                        size={21}
                        aria-hidden="true"
                      />
                    </button>

                    {activeMenuCardId === card.id && (
                      <div className="smart-card-item__menu">
                        <button
                          type="button"
                          onClick={() => {
                            handleEditCard(card);
                          }}
                        >
                          <Pencil size={17} />
                          Edit card
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void handleShareCard(card);
                          }}
                        >
                          <Share2 size={17} />
                          Share card
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void handleDuplicateCard(
                              card,
                            );
                          }}
                        >
                          <Copy size={17} />
                          Duplicate
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void handleDisableCard(card);
                          }}
                        >
                          <CheckCircle2 size={17} />
                          {card.status === "disabled"
                            ? "Activate card"
                            : "Disable card"}
                        </button>

                        <button
                          type="button"
                          className="smart-card-item__menu-delete"
                          onClick={() => {
                            void handleDeleteCard(card);
                          }}
                        >
                          <Trash2 size={17} />
                          Delete card
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="smart-card-item__metrics">
                  <div>
                    <Eye size={18} />
                    <span>Views</span>
                    <strong>
                      {formatNumber(
                        card.profileViews,
                      )}
                    </strong>
                  </div>

                  <div>
                    <RadioTower size={18} />
                    <span>NFC taps</span>
                    <strong>
                      {formatNumber(card.nfcTaps)}
                    </strong>
                  </div>

                  <div>
                    <QrCode size={18} />
                    <span>Shares</span>
                    <strong>
                      {formatNumber(card.qrScans)}
                    </strong>
                  </div>

                  <div>
                    <UsersRound size={18} />
                    <span>Leads</span>
                    <strong>
                      {formatNumber(
                        card.leadsCaptured,
                      )}
                    </strong>
                  </div>
                </div>

                <div className="smart-card-item__actions">
                  <button
                    type="button"
                    onClick={() => {
                      handlePreviewCard(card);
                    }}
                  >
                    <Eye
                      size={18}
                      aria-hidden="true"
                    />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleEditCard(card);
                    }}
                  >
                    <Pencil
                      size={18}
                      aria-hidden="true"
                    />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void handleShareCard(card);
                    }}
                  >
                    <Share2
                      size={18}
                      aria-hidden="true"
                    />
                    Share
                  </button>
                </div>

                <button
                  type="button"
                  className="smart-card-item__analytics-link"
                  onClick={() => {
                    navigate(
                      `${ROUTES.ANALYTICS}?cardId=${encodeURIComponent(
                        card.id,
                      )}`,
                    );
                  }}
                >
                  <BarChart3
                    size={17}
                    aria-hidden="true"
                  />

                  View card analytics

                  <ArrowRight
                    size={17}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}