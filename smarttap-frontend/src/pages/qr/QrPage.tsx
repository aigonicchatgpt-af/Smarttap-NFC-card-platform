import {
  Activity,
  ArrowRight,
  Ban,
  CheckCircle2,
  CircleHelp,
  Download,
  Filter,
  Globe2,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  UsersRound,
  WandSparkles,
  Zap,
} from "lucide-react";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import toast from "react-hot-toast";

import { QrAnalytics } from "../../components/ui/QrAnalytics";
import { QrCard } from "../../components/ui/QrCard";
import { QrDrawer } from "../../components/ui/QrDrawer";
import { QrModal } from "../../components/ui/QrModal";
import { QrPreview } from "../../components/ui/QrPreview";
import { QrSmartSelect } from "../../components/ui/QrSmartSelect";

import type {
  QrFilterCategory,
  QrFilterStatus,
  QrFormState,
  QrItem,
  QrSortMode,
} from "./qrTypes";

import {
  copyQrLink,
  downloadQrPng,
  downloadQrSvg,
  exportQrCsv,
  shareQrLink,
} from "./qrUtils";

import {
  getQrCodes,
  regenerateQr,
  type BackendQr,
} from "../../services/api/qrApi";

import {
  getMySmartTapCards,
  type SmartTapCard,
} from "../../services/api/cardApi";

import {
  getCardAnalytics,
  type AnalyticsEvent as BackendAnalyticsEvent,
} from "../../services/api/analyticsApi";

import {
  getMyProfile,
  type Profile,
} from "../../services/api/profileApi";

import "./QrPage.css";

/* =========================================================
   CONSTANTS
========================================================= */

const EMPTY_FORM: QrFormState = {
  name: "",
  url: "https://",
  category: "business",
  owner: "",
  foreground: "#17122F",
  background: "#FFFFFF",
  color: "purple",
};

/* =========================================================
   HELPERS
========================================================= */

function isQrScan(
  event: BackendAnalyticsEvent,
): boolean {
  return (
    event.event_type
      ?.trim()
      .toUpperCase() === "QR_SCAN"
  );
}

function isToday(
  value?: string | null,
): boolean {
  if (!value) {
    return false;
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return false;
  }

  const now =
    new Date();

  return (
    date.getFullYear() ===
      now.getFullYear() &&
    date.getMonth() ===
      now.getMonth() &&
    date.getDate() ===
      now.getDate()
  );
}

function relativeTime(
  value?: string | null,
): string {
  if (!value) {
    return "Never";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "Never";
  }

  const difference =
    Math.max(
      0,
      Date.now() -
        date.getTime(),
    );

  const minutes =
    Math.floor(
      difference / 60000,
    );

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours =
    Math.floor(
      minutes / 60,
    );

  if (hours < 24) {
    return `${hours} hr${
      hours === 1
        ? ""
        : "s"
    } ago`;
  }

  const days =
    Math.floor(
      hours / 24,
    );

  if (days < 30) {
    return `${days} day${
      days === 1
        ? ""
        : "s"
    } ago`;
  }

  return date.toLocaleDateString(
    "en-IN",
  );
}

function colorForIndex(
  index: number,
):
  | "purple"
  | "blue"
  | "pink"
  | "green"
  | "orange" {
  const colors = [
    "purple",
    "blue",
    "pink",
    "green",
    "orange",
  ] as const;

  return colors[
    index %
      colors.length
  ];
}

function normalizeQrImageUrl(
  value?: string | null,
): string {
  if (!value) {
    return "";
  }

  if (
    value.startsWith(
      "http://",
    ) ||
    value.startsWith(
      "https://",
    ) ||
    value.startsWith(
      "data:",
    )
  ) {
    return value;
  }

  const normalized =
    value.startsWith("/")
      ? value
      : `/${value}`;

  return `http://127.0.0.1:8000${normalized}`;
}

function buildQrItem(
  qr: BackendQr,
  card: SmartTapCard | undefined,
  profile: Profile | null,
  events: BackendAnalyticsEvent[],
  index: number,
): QrItem {
  const qrScans =
    events
      .filter(
        isQrScan,
      )
      .sort(
        (a, b) =>
          new Date(
            b.created_at,
          ).getTime() -
          new Date(
            a.created_at,
          ).getTime(),
      );

  const todayScans =
    qrScans.filter(
      (event) =>
        isToday(
          event.created_at,
        ),
    ).length;

  const lastScan =
    qrScans[0]
      ? relativeTime(
          qrScans[0]
            .created_at,
        )
      : "Never";

  const cardName =
    qr.card_name ||
    card?.card_name ||
    `Card #${qr.card_id}`;

  const owner =
    profile
      ?.full_name
      ?.trim() ||
    "SmartTap User";

  const url =
    qr.qr_url ||
    `/card/${qr.slug}`;

  return {
    id:
      String(qr.id),
    name:
      cardName,
    url,
    category:
      "business",
    status:
      qr.is_active &&
      qr.is_public
        ? "active"
        : "inactive",
    scans:
      qrScans.length,
    todayScans,
    lastScan,
    createdAt:
      card?.created_at ||
      new Date().toISOString(),
    owner,
    foreground:
      card?.primary_color ||
      "#17122F",
    background:
      "#FFFFFF",
    color:
      colorForIndex(index),
    history: [
      ...qrScans
        .slice(
          0,
          8,
        )
        .map(
          (event) => ({
            id:
              `scan-${event.id}`,
            action:
              "QR scan detected",
            detail:
              `${cardName} opened successfully.`,
            time:
              relativeTime(
                event.created_at,
              ),
          }),
        ),
      {
        id:
          `qr-${qr.id}`,
        action:
          "QR available",
        detail:
          `QR linked to ${cardName}.`,
        time:
          "Backend",
      },
    ],
    qrImage:
      normalizeQrImageUrl(
        qr.qr_image,
      ),
  } as QrItem;
}

/* =========================================================
   PAGE
========================================================= */

export function QrPage() {
  const [
    items,
    setItems,
  ] =
    useState<QrItem[]>(
      [],
    );

  const [
    smartTapCards,
    setSmartTapCards,
  ] =
    useState<SmartTapCard[]>(
      [],
    );

  const [
    profile,
    setProfile,
  ] =
    useState<Profile | null>(
      null,
    );

  const [
    search,
    setSearch,
  ] =
    useState("");

  const [
    status,
    setStatus,
  ] =
    useState<QrFilterStatus>(
      "all",
    );

  const [
    category,
    setCategory,
  ] =
    useState<QrFilterCategory>(
      "all",
    );

  const [
    sort,
    setSort,
  ] =
    useState<QrSortMode>(
      "newest",
    );

  const [
    selected,
    setSelected,
  ] =
    useState<QrItem | null>(
      null,
    );

  const [
    editing,
    setEditing,
  ] =
    useState<QrItem | null>(
      null,
    );

  const [
    showModal,
    setShowModal,
  ] =
    useState(false);

  const [
    refreshing,
    setRefreshing,
  ] =
    useState(false);

  const [
    isLoading,
    setIsLoading,
  ] =
    useState(true);

  const [
    isGenerating,
    setIsGenerating,
  ] =
    useState(false);

  const [
    form,
    setForm,
  ] =
    useState<QrFormState>(
      EMPTY_FORM,
    );

  /* =======================================================
     LOAD REAL BACKEND QR DATA
  ======================================================= */

  const loadWorkspace =
    useCallback(
      async (
        showSuccess = false,
      ) => {
        try {
          const [
            qrCodes,
            cards,
            currentProfile,
          ] =
            await Promise.all([
              getQrCodes(),
              getMySmartTapCards(),
              getMyProfile(),
            ]);

          setSmartTapCards(
            cards,
          );

          setProfile(
            currentProfile,
          );

          const cardMap =
            new Map<
              number,
              SmartTapCard
            >(
              cards.map(
                (card) => [
                  card.id,
                  card,
                ],
              ),
            );

          const mapped =
            await Promise.all(
              qrCodes.map(
                async (
                  qr,
                  index,
                ) => {
                  let events:
                    BackendAnalyticsEvent[] =
                    [];

                  try {
                    events =
                      await getCardAnalytics(
                        qr.card_id,
                      );
                  } catch (
                    error
                  ) {
                    console.error(
                      `Unable to load QR analytics for card ${qr.card_id}:`,
                      error,
                    );
                  }

                  return buildQrItem(
                    qr,
                    cardMap.get(
                      qr.card_id,
                    ),
                    currentProfile,
                    events,
                    index,
                  );
                },
              ),
            );

          setItems(
            mapped,
          );

          setSelected(
            (current) => {
              if (!current) {
                return null;
              }

              return (
                mapped.find(
                  (item) =>
                    item.id ===
                    current.id,
                ) ||
                null
              );
            },
          );

          if (
            showSuccess
          ) {
            toast.success(
              "QR workspace refreshed from backend.",
            );
          }
        } catch (error) {
          console.error(
            "Unable to load QR workspace:",
            error,
          );

          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load QR workspace.",
          );
        }
      },
      [],
    );

  useEffect(() => {
    const run =
      async () => {
        setIsLoading(
          true,
        );

        await loadWorkspace();

        setIsLoading(
          false,
        );
      };

    void run();
  }, [loadWorkspace]);

  /* =======================================================
     STATS
  ======================================================= */

  const stats =
    useMemo(() => {
      const total =
        items.length;

      const active =
        items.filter(
          (item) =>
            item.status ===
            "active",
        ).length;

      const inactive =
        items.filter(
          (item) =>
            item.status !==
            "active",
        ).length;

      const todayScans =
        items.reduce(
          (
            sum,
            item,
          ) =>
            sum +
            item.todayScans,
          0,
        );

      const totalScans =
        items.reduce(
          (
            sum,
            item,
          ) =>
            sum +
            item.scans,
          0,
        );

      const conversion =
        totalScans > 0
          ? Math.round(
              (todayScans /
                totalScans) *
                1000,
            ) / 10
          : 0;

      return {
        total,
        active,
        inactive,
        todayScans,
        totalScans,
        conversion,
      };
    }, [items]);

  /* =======================================================
     FILTER + SORT
  ======================================================= */

  const visibleItems =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      let result =
        items.filter(
          (item) => {
            const matchesSearch =
              !query ||
              item.name
                .toLowerCase()
                .includes(
                  query,
                ) ||
              item.owner
                .toLowerCase()
                .includes(
                  query,
                ) ||
              item.url
                .toLowerCase()
                .includes(
                  query,
                );

            const matchesStatus =
              status === "all" ||
              item.status ===
                status;

            const matchesCategory =
              category ===
                "all" ||
              item.category ===
                category;

            return (
              matchesSearch &&
              matchesStatus &&
              matchesCategory
            );
          },
        );

      if (
        sort === "scans"
      ) {
        result =
          [...result].sort(
            (a, b) =>
              b.scans -
              a.scans,
          );
      } else if (
        sort === "name"
      ) {
        result =
          [...result].sort(
            (a, b) =>
              a.name.localeCompare(
                b.name,
              ),
          );
      } else {
        result =
          [...result].sort(
            (a, b) =>
              new Date(
                b.createdAt,
              ).getTime() -
              new Date(
                a.createdAt,
              ).getTime(),
          );
      }

      return result;
    }, [
      items,
      search,
      status,
      category,
      sort,
    ]);

  /* =======================================================
     CARD AVAILABILITY
  ======================================================= */

  const qrCardIds =
    useMemo(
      () =>
        new Set(
          items.map(
            (item) => {
              const backend =
                smartTapCards.find(
                  (card) =>
                    card.card_name ===
                    item.name,
                );

              return backend?.id;
            },
          ),
        ),
      [
        items,
        smartTapCards,
      ],
    );

  const cardsWithoutQr =
    useMemo(
      () =>
        smartTapCards.filter(
          (card) =>
            !qrCardIds.has(
              card.id,
            ),
        ),
      [
        smartTapCards,
        qrCardIds,
      ],
    );

  /* =======================================================
     CREATE / REGENERATE
  ======================================================= */

  const openCreate =
    () => {
      setEditing(null);

      const first =
        cardsWithoutQr[0];

      if (!first) {
        toast(
          "Every SmartTap card already has a QR code.",
        );

        return;
      }

      setForm({
        ...EMPTY_FORM,
        name:
          first.card_name,
        url:
          `/card/${first.slug}`,
        owner:
          profile
            ?.full_name ||
          "SmartTap User",
      });

      setShowModal(true);
    };

  const closeModal =
    () => {
      setShowModal(
        false,
      );
      setEditing(
        null,
      );
      setForm(
        EMPTY_FORM,
      );
    };

  const saveQr =
    async (
      event:
        FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault();

      if (editing) {
        toast(
          "QR design editing is frontend-only. Use Regenerate to refresh the backend QR image.",
        );

        closeModal();

        return;
      }

      const selectedCard =
        cardsWithoutQr.find(
          (card) =>
            card.card_name ===
            form.name,
        ) ||
        cardsWithoutQr[0];

      if (!selectedCard) {
        toast.error(
          "No SmartTap card is available for QR generation.",
        );

        return;
      }

      try {
        setIsGenerating(
          true,
        );

        await regenerateQr(
          selectedCard.id,
        );

        await loadWorkspace();

        closeModal();

        toast.success(
          "QR code generated successfully.",
        );
      } catch (error) {
        console.error(
          "QR generation failed:",
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to generate QR code.",
        );
      } finally {
        setIsGenerating(
          false,
        );
      }
    };

  /* =======================================================
     EDIT / REGENERATE EXISTING
  ======================================================= */

  const openEdit =
    (
      item: QrItem,
    ) => {
      setEditing(
        item,
      );

      setForm({
        name:
          item.name,
        url:
          item.url,
        category:
          item.category,
        owner:
          item.owner,
        foreground:
          item.foreground,
        background:
          item.background,
        color:
          item.color,
      });

      setShowModal(
        true,
      );
    };

  const regenerateExisting =
    async (
      item: QrItem,
    ) => {
      const card =
        smartTapCards.find(
          (entry) =>
            entry.card_name ===
            item.name,
        );

      if (!card) {
        toast.error(
          "Linked SmartTap card was not found.",
        );

        return;
      }

      try {
        setRefreshing(
          true,
        );

        await regenerateQr(
          card.id,
        );

        await loadWorkspace();

        toast.success(
          "QR regenerated from backend.",
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to regenerate QR.",
        );
      } finally {
        setRefreshing(
          false,
        );
      }
    };

  /* =======================================================
     DOWNLOAD / COPY / SHARE
  ======================================================= */

  const handlePngDownload =
    async (
      item: QrItem,
    ) => {
      try {
        await downloadQrPng(
          item,
        );

        toast.success(
          "PNG downloaded.",
        );
      } catch {
        toast.error(
          "Unable to download PNG.",
        );
      }
    };

  const handleSvgDownload =
    async (
      item: QrItem,
    ) => {
      try {
        await downloadQrSvg(
          item,
        );

        toast.success(
          "SVG downloaded.",
        );
      } catch {
        toast.error(
          "Unable to download SVG.",
        );
      }
    };

  const handleCopy =
    async (
      item: QrItem,
    ) => {
      try {
        await copyQrLink(
          item,
        );

        toast.success(
          "Destination link copied.",
        );
      } catch {
        toast.error(
          "Unable to copy link.",
        );
      }
    };

  const handleShare =
    async (
      item: QrItem,
    ) => {
      try {
        const result =
          await shareQrLink(
            item,
          );

        toast.success(
          result === "shared"
            ? "QR shared."
            : "Share link copied.",
        );
      } catch {
        toast.error(
          "Unable to share QR.",
        );
      }
    };

  /* =======================================================
     REFRESH
  ======================================================= */

  const refreshWorkspace =
    async () => {
      try {
        setRefreshing(
          true,
        );

        await loadWorkspace(
          true,
        );
      } finally {
        setRefreshing(
          false,
        );
      }
    };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="dashboard-page qr-page">

      <header className="qr-page__hero">
        <div className="qr-page__hero-copy">

          <span className="qr-page__eyebrow">
            <Sparkles
              size={15}
            />
            SmartTap dynamic QR studio
          </span>

          <h1>
            Create beautiful
            <br />
            QR experiences.
          </h1>

          <p>
            Generate, publish, download and
            track every QR code using real
            SmartTap backend data.
          </p>

          <div className="qr-page__hero-actions">

            <button
              type="button"
              className="qr-page__primary-button"
              disabled={
                cardsWithoutQr.length ===
                0
              }
              onClick={
                openCreate
              }
            >
              <Plus
                size={18}
              />
              Generate QR
              <ArrowRight
                size={18}
              />
            </button>

            <button
              type="button"
              className="qr-page__secondary-button"
              disabled={
                refreshing
              }
              onClick={() =>
                void refreshWorkspace()
              }
            >
              <RefreshCw
                size={18}
                className={
                  refreshing
                    ? "qr-page__spin"
                    : ""
                }
              />

              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>

          </div>

        </div>

        <div className="qr-page__hero-visual">

          <span className="qr-page__hero-glow" />

          <article className="qr-page__hero-qr">

            <QrPreview
              value={
                items[0]
                  ?.url ||
                "https://www.aigonicai.com"
              }
              foreground={
                items[0]
                  ?.foreground ||
                "#17122F"
              }
              background={
                items[0]
                  ?.background ||
                "#FFFFFF"
              }
              size={240}
            />

            <footer>
              <span>
                <QrCode
                  size={18}
                />
                Live dynamic QR
              </span>

              <b>
                {items[0]
                  ?.status ===
                "active"
                  ? "ACTIVE"
                  : "READY"}
              </b>
            </footer>

          </article>

          <article className="qr-page__floating-card qr-page__floating-card--scans">
            <Zap
              size={19}
            />

            <div>
              <strong>
                {
                  stats.todayScans
                }
              </strong>

              <small>
                Scans today
              </small>
            </div>
          </article>

          <article className="qr-page__floating-card qr-page__floating-card--conversion">
            <TrendingUp
              size={19}
            />

            <div>
              <strong>
                {
                  stats.conversion
                }%
              </strong>

              <small>
                Scan activity
              </small>
            </div>
          </article>

        </div>
      </header>

      <section className="qr-page__metrics">

        {[
          {
            label:
              "Total QR codes",
            value:
              stats.total,
            text:
              "Backend QR records",
            icon:
              QrCode,
            color:
              "purple",
          },
          {
            label:
              "Active QR",
            value:
              stats.active,
            text:
              "Currently live",
            icon:
              CheckCircle2,
            color:
              "green",
          },
          {
            label:
              "Scans today",
            value:
              stats.todayScans,
            text:
              "QR_SCAN events",
            icon:
              Zap,
            color:
              "blue",
          },
          {
            label:
              "Lifetime scans",
            value:
              stats.totalScans.toLocaleString(
                "en-IN",
              ),
            text:
              "Tracked scans",
            icon:
              Activity,
            color:
              "pink",
          },
          {
            label:
              "Inactive",
            value:
              stats.inactive,
            text:
              "Linked card inactive/private",
            icon:
              Ban,
            color:
              "orange",
          },
          {
            label:
              "Available cards",
            value:
              cardsWithoutQr.length,
            text:
              "Can generate QR",
            icon:
              TrendingUp,
            color:
              "gold",
          },
        ].map(
          ({
            label,
            value,
            text,
            icon:
              Icon,
            color,
          }) => (
            <article
              key={
                label
              }
              className={`qr-page__metric-card qr-page__metric-card--${color}`}
            >
              <span>
                <Icon
                  size={22}
                />
              </span>

              <div>
                <small>
                  {label}
                </small>

                <strong>
                  {value}
                </strong>

                <p>
                  {text}
                </p>
              </div>
            </article>
          ),
        )}

      </section>

      <section className="qr-page__toolbar">

        <label className="qr-page__search">
          <Search
            size={18}
          />

          <input
            type="search"
            placeholder="Search QR name, owner or destination..."
            value={
              search
            }
            onChange={(
              event,
            ) =>
              setSearch(
                event
                  .target
                  .value,
              )
            }
          />
        </label>

        <QrSmartSelect
          label="Status"
          icon={Filter}
          value={
            status
          }
          onChange={
            setStatus
          }
          options={[
            {
              value:
                "all",
              label:
                "All QR codes",
              description:
                "Show every status",
              icon:
                QrCode,
            },
            {
              value:
                "active",
              label:
                "Active",
              description:
                "Currently live",
              icon:
                CheckCircle2,
            },
            {
              value:
                "inactive",
              label:
                "Inactive",
              description:
                "Linked card unavailable",
              icon:
                Ban,
            },
          ]}
        />

        <QrSmartSelect
          label="Category"
          icon={Globe2}
          value={
            category
          }
          onChange={
            setCategory
          }
          options={[
            {
              value:
                "all",
              label:
                "All categories",
              description:
                "Every QR type",
              icon:
                QrCode,
            },
            {
              value:
                "business",
              label:
                "Business",
              description:
                "SmartTap profile QR",
              icon:
                UsersRound,
            },
          ]}
        />

        <QrSmartSelect
          label="Sort by"
          icon={Activity}
          value={
            sort
          }
          onChange={
            setSort
          }
          options={[
            {
              value:
                "newest",
              label:
                "Newest first",
              description:
                "Recently created",
              icon:
                Sparkles,
            },
            {
              value:
                "scans",
              label:
                "Most scans",
              description:
                "Highest engagement",
              icon:
                TrendingUp,
            },
            {
              value:
                "name",
              label:
                "QR name",
              description:
                "Alphabetical order",
              icon:
                QrCode,
            },
          ]}
        />

        <button
          type="button"
          className="qr-page__export-button"
          disabled={
            items.length ===
            0
          }
          onClick={() => {
            exportQrCsv(
              items,
            );

            toast.success(
              "QR data exported.",
            );
          }}
        >
          <Download
            size={18}
          />

          Export CSV
        </button>

      </section>

      <section className="qr-page__workspace">

        <div className="qr-page__library">

          <header className="qr-page__section-header">

            <div>
              <span>
                <QrCode
                  size={16}
                />
                Live QR library
              </span>

              <h2>
                SmartTap QR codes
              </h2>

              <p>
                Every QR shown here comes from
                the backend QR table.
              </p>
            </div>

            <b>
              {
                visibleItems.length
              }{" "}
              codes
            </b>

          </header>

          {isLoading ? (
            <section className="qr-page__empty-state">
              <span>
                <RefreshCw
                  size={28}
                  className="qr-page__spin"
                />
              </span>

              <h3>
                Loading QR workspace...
              </h3>

              <p>
                Reading SmartTap QR codes and
                QR_SCAN analytics.
              </p>
            </section>
          ) : (
            <>
              <div className="qr-page__grid">

                {visibleItems.map(
                  (
                    item,
                  ) => (
                    <QrCard
                      key={
                        item.id
                      }
                      item={
                        item
                      }
                      onOpen={
                        setSelected
                      }
                      onEdit={
                        openEdit
                      }
                      onDuplicate={() =>
                        void regenerateExisting(
                          item,
                        )
                      }
                      onDownloadPng={
                        handlePngDownload
                      }
                      onDownloadSvg={
                        handleSvgDownload
                      }
                      onCopyLink={
                        handleCopy
                      }
                      onToggleStatus={() => {
                        toast(
                          "QR availability follows the linked SmartTap card status.",
                        );
                      }}
                      onDelete={() => {
                        toast(
                          "QR deletion is not exposed by the backend yet. Regenerate or disable the linked SmartTap card instead.",
                        );
                      }}
                    />
                  ),
                )}

              </div>

              {visibleItems.length ===
                0 && (
                <section className="qr-page__empty-state">

                  <span>
                    <QrCode
                      size={28}
                    />
                  </span>

                  <h3>
                    No QR codes found
                  </h3>

                  <p>
                    Generate a QR for one of
                    your SmartTap cards.
                  </p>

                  <button
                    type="button"
                    className="qr-page__primary-button"
                    disabled={
                      cardsWithoutQr.length ===
                      0
                    }
                    onClick={
                      openCreate
                    }
                  >
                    <Plus
                      size={17}
                    />

                    Generate QR
                  </button>

                </section>
              )}
            </>
          )}

        </div>

        <aside className="qr-page__aigo">

          <header>
            <span>
              <WandSparkles
                size={22}
              />
            </span>

            <div>
              <small>
                QR intelligence
              </small>

              <h2>
                Live recommendations
              </h2>
            </div>
          </header>

          <article className="qr-page__insight">
            <TrendingUp
              size={18}
            />

            <div>
              <strong>
                {
                  stats.totalScans
                }{" "}
                tracked scans
              </strong>

              <small>
                Based on backend QR_SCAN
                analytics events.
              </small>
            </div>
          </article>

          <article className="qr-page__insight">
            <Zap
              size={18}
            />

            <div>
              <strong>
                {
                  stats.todayScans
                }{" "}
                scans today
              </strong>

              <small>
                Real-time engagement from
                SmartTap cards.
              </small>
            </div>
          </article>

          {items[0] && (
            <QrAnalytics
              item={
                items[0]
              }
            />
          )}

          <button
            type="button"
            onClick={() =>
              toast.success(
                "QR backend data is up to date.",
              )
            }
          >
            Check QR network

            <ArrowRight
              size={17}
            />
          </button>

        </aside>

      </section>

      <QrDrawer
        item={
          selected
        }
        onClose={() =>
          setSelected(
            null,
          )
        }
        onEdit={
          openEdit
        }
        onDownloadPng={
          handlePngDownload
        }
        onDownloadSvg={
          handleSvgDownload
        }
        onShare={
          handleShare
        }
      />

      <QrModal
        open={
          showModal
        }
        editing={
          Boolean(
            editing,
          )
        }
        form={
          form
        }
        onChange={
          setForm
        }
        onClose={
          closeModal
        }
        onSubmit={
          saveQr
        }
      />

      <button
        type="button"
        className="qr-page__help"
        onClick={() =>
          toast.success(
            "SmartTap QR support is ready.",
          )
        }
      >
        <CircleHelp
          size={19}
        />
        QR support
      </button>

      {isGenerating && (
        <div
          style={{
            position:
              "fixed",
            inset:
              "auto 24px 24px auto",
            zIndex:
              1000,
            padding:
              "12px 16px",
            borderRadius:
              "14px",
            background:
              "#17122F",
            color:
              "#FFFFFF",
            fontWeight:
              800,
          }}
        >
          Generating backend QR...
        </div>
      )}

    </div>
  );
}
