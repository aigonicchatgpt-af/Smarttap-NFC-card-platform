import {
  Activity,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  CreditCard,
  Download,
  Eye,
  Filter,
  History,
  MoreHorizontal,
  Plus,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  Wifi,
  X,
  Zap,
} from "lucide-react";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import { NfcSmartSelect } from "../../components/ui/NfcSmartSelect";

import {
  createNfcTag,
  deleteNfcTag,
  getNfcTags,
  toggleNfcTag,
} from "../../services/api/nfcApi";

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

import "./NfcPage.css";

/* =========================================================
   TYPES
========================================================= */

type NfcStatus =
  | "active"
  | "inactive";

type NfcColor =
  | "purple"
  | "blue"
  | "pink"
  | "green"
  | "orange";

type NfcHistoryItem = {
  id: string;
  action: string;
  detail: string;
  time: string;
};

type NfcCard = {
  id: number;
  tagUid: string;
  serial: string;
  cardId: number;
  cardName: string;
  slug: string;
  owner: string;
  email: string;
  status: NfcStatus;
  taps: number;
  todayTaps: number;
  lastTap: string;
  assignedAt: string;
  color: NfcColor;
  history: NfcHistoryItem[];
};

type CreateForm = {
  cardId: string;
  tagUid: string;
  serialNumber: string;
  color: NfcColor;
};

/* =========================================================
   CONSTANTS
========================================================= */

const EMPTY_CREATE_FORM: CreateForm = {
  cardId: "",
  tagUid: "",
  serialNumber: "",
  color: "purple",
};

const NFC_COLORS: NfcColor[] = [
  "purple",
  "blue",
  "pink",
  "green",
  "orange",
];

/* =========================================================
   HELPERS
========================================================= */

function formatDate(
  value?: string | null,
): string {
  if (!value) {
    return "Not available";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
    },
  ).format(date);
}

function relativeTime(
  value?: string | null,
): string {
  if (!value) {
    return "Never";
  }

  const created =
    new Date(value);

  if (
    Number.isNaN(
      created.getTime(),
    )
  ) {
    return "Never";
  }

  const difference =
    Math.max(
      0,
      Date.now() -
        created.getTime(),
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

  return formatDate(
    value,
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

  const today =
    new Date();

  return (
    date.getFullYear() ===
      today.getFullYear() &&
    date.getMonth() ===
      today.getMonth() &&
    date.getDate() ===
      today.getDate()
  );
}

function getInitials(
  value: string,
): string {
  const initials =
    value
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(
        (part) =>
          part.charAt(0),
      )
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return initials || "ST";
}

function isNfcTap(
  event:
    BackendAnalyticsEvent,
): boolean {
  return (
    event.event_type
      ?.trim()
      .toUpperCase() ===
    "NFC_TAP"
  );
}

function colorForIndex(
  index: number,
): NfcColor {
  return NFC_COLORS[
    index %
      NFC_COLORS.length
  ];
}

function exportCsv(
  cards: NfcCard[],
): void {
  const rows = [
    [
      "Card Name",
      "Card ID",
      "Tag UID",
      "Serial Number",
      "Owner",
      "Email",
      "Status",
      "Total Taps",
      "Today Taps",
      "Last Tap",
      "Registered",
    ],

    ...cards.map(
      (card) => [
        card.cardName,
        String(card.cardId),
        card.tagUid,
        card.serial,
        card.owner,
        card.email,
        card.status,
        String(card.taps),
        String(
          card.todayTaps,
        ),
        card.lastTap,
        card.assignedAt,
      ],
    ),
  ];

  const csv =
    rows
      .map(
        (row) =>
          row
            .map(
              (cell) =>
                `"${String(
                  cell,
                ).replace(
                  /"/g,
                  '""',
                )}"`,
            )
            .join(","),
      )
      .join("\n");

  const blob =
    new Blob(
      [csv],
      {
        type:
          "text/csv;charset=utf-8",
      },
    );

  const url =
    URL.createObjectURL(
      blob,
    );

  const anchor =
    document.createElement(
      "a",
    );

  anchor.href = url;
  anchor.download =
    "smarttap-nfc-cards.csv";

  document.body.appendChild(
    anchor,
  );

  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

/* =========================================================
   COMPONENT
========================================================= */

export function NfcPage() {
  const menuRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  const [
    cards,
    setCards,
  ] =
    useState<NfcCard[]>(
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
    statusFilter,
    setStatusFilter,
  ] =
    useState<
      "all" | NfcStatus
    >("all");

  const [
    sort,
    setSort,
  ] =
    useState<
      "newest" |
      "taps" |
      "name"
    >("newest");

  const [
    selectedCard,
    setSelectedCard,
  ] =
    useState<NfcCard | null>(
      null,
    );

  const [
    activeMenuId,
    setActiveMenuId,
  ] =
    useState<number | null>(
      null,
    );

  const [
    showCreateModal,
    setShowCreateModal,
  ] =
    useState(false);

  const [
    showDeleteModal,
    setShowDeleteModal,
  ] =
    useState(false);

  const [
    createForm,
    setCreateForm,
  ] =
    useState<CreateForm>(
      EMPTY_CREATE_FORM,
    );

  const [
    isLoading,
    setIsLoading,
  ] =
    useState(true);

  const [
    isRefreshing,
    setIsRefreshing,
  ] =
    useState(false);

  const [
    isCreating,
    setIsCreating,
  ] =
    useState(false);

  const [
    isDeleting,
    setIsDeleting,
  ] =
    useState(false);

  const [
    busyTagUid,
    setBusyTagUid,
  ] =
    useState<string | null>(
      null,
    );

  /* =======================================================
     LOAD + MAP BACKEND DATA
  ======================================================= */

  const loadNfcNetwork =
    useCallback(
      async (
        showSuccess = false,
      ) => {
        try {
          const [
            backendNfc,
            backendCards,
            backendProfile,
          ] =
            await Promise.all([
              getNfcTags(),
              getMySmartTapCards(),
              getMyProfile(),
            ]);

          setSmartTapCards(
            backendCards,
          );

          setProfile(
            backendProfile,
          );

          const cardMap =
            new Map<
              number,
              SmartTapCard
            >(
              backendCards.map(
                (card) => [
                  card.id,
                  card,
                ],
              ),
            );

          const mappedCards =
            await Promise.all(
              backendNfc.map(
                async (
                  nfc,
                  index,
                ) => {
                  const card =
                    cardMap.get(
                      nfc.card_id,
                    );

                  let events:
                    BackendAnalyticsEvent[] =
                    [];

                  try {
                    events =
                      await getCardAnalytics(
                        nfc.card_id,
                      );
                  } catch (
                    error
                  ) {
                    console.error(
                      `Unable to load analytics for NFC card ${nfc.card_id}:`,
                      error,
                    );
                  }

                  const nfcEvents =
                    events
                      .filter(
                        isNfcTap,
                      )
                      .sort(
                        (
                          a,
                          b,
                        ) =>
                          new Date(
                            b.created_at,
                          ).getTime() -
                          new Date(
                            a.created_at,
                          ).getTime(),
                      );

                  const todayTaps =
                    nfcEvents.filter(
                      (event) =>
                        isToday(
                          event.created_at,
                        ),
                    ).length;

                  const lastEvent =
                    nfcEvents[0];

                  const owner =
                    backendProfile
                      ?.full_name
                      ?.trim() ||
                    "SmartTap User";

                  const email =
                    backendProfile
                      ?.email
                      ?.trim() ||
                    "";

                  const history:
                    NfcHistoryItem[] =
                    [
                      ...nfcEvents
                        .slice(
                          0,
                          7,
                        )
                        .map(
                          (
                            event,
                          ) => ({
                            id:
                              `tap-${event.id}`,
                            action:
                              "NFC tap detected",
                            detail:
                              `${
                                card
                                  ?.card_name ||
                                "SmartTap Card"
                              } opened successfully.`,
                            time:
                              relativeTime(
                                event.created_at,
                              ),
                          }),
                        ),

                      {
                        id:
                          `registered-${nfc.id}`,
                        action:
                          "NFC tag registered",
                        detail:
                          `Tag ${
                            nfc.tag_uid
                          } was linked to ${
                            card
                              ?.card_name ||
                            `Card #${nfc.card_id}`
                          }.`,
                        time:
                          relativeTime(
                            nfc.created_at,
                          ),
                      },
                    ];

                  return {
                    id:
                      nfc.id,
                    tagUid:
                      nfc.tag_uid,
                    serial:
                      nfc.serial_number
                        ?.trim() ||
                      nfc.tag_uid,
                    cardId:
                      nfc.card_id,
                    cardName:
                      card
                        ?.card_name ||
                      `Card #${nfc.card_id}`,
                    slug:
                      card?.slug ||
                      "",
                    owner,
                    email,
                    status:
                      nfc.is_active
                        ? "active"
                        : "inactive",
                    taps:
                      card
                        ?.total_taps ||
                      nfcEvents.length,
                    todayTaps,
                    lastTap:
                      lastEvent
                        ? relativeTime(
                            lastEvent.created_at,
                          )
                        : "Never",
                    assignedAt:
                      formatDate(
                        nfc.created_at,
                      ),
                    color:
                      colorForIndex(
                        index,
                      ),
                    history,
                  } satisfies NfcCard;
                },
              ),
            );

          setCards(
            mappedCards,
          );

          setSelectedCard(
            (current) => {
              if (!current) {
                return null;
              }

              return (
                mappedCards.find(
                  (item) =>
                    item.id ===
                    current.id,
                ) ||
                null
              );
            },
          );

          if (showSuccess) {
            toast.success(
              "NFC network refreshed from backend.",
            );
          }
        } catch (error) {
          console.error(
            "NFC network load failed:",
            error,
          );

          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load NFC network.",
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

        await loadNfcNetwork();

        setIsLoading(
          false,
        );
      };

    void run();
  }, [loadNfcNetwork]);

  /* =======================================================
     CLOSE MENU
  ======================================================= */

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setActiveMenuId(null);
      }
    };

    document.addEventListener(
      "mousedown",
      closeMenu,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        closeMenu,
      );
    };
  }, []);

  /* =======================================================
     STATS
  ======================================================= */

  const stats =
    useMemo(() => {
      const active =
        cards.filter(
          (card) =>
            card.status ===
            "active",
        ).length;

      const inactive =
        cards.filter(
          (card) =>
            card.status ===
            "inactive",
        ).length;

      const totalTaps =
        cards.reduce(
          (
            sum,
            card,
          ) =>
            sum +
            card.taps,
          0,
        );

      const todayTaps =
        cards.reduce(
          (
            sum,
            card,
          ) =>
            sum +
            card.todayTaps,
          0,
        );

      const successRate =
        cards.length
          ? Math.round(
              (active /
                cards.length) *
                1000,
            ) / 10
          : 0;

      return {
        total:
          cards.length,
        active,
        inactive,
        totalTaps,
        todayTaps,
        successRate,
      };
    }, [cards]);

  /* =======================================================
     SEARCH / FILTER / SORT
  ======================================================= */

  const visibleCards =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      let result =
        cards.filter(
          (card) => {
            const matchesSearch =
              !query ||
              card.cardName
                .toLowerCase()
                .includes(
                  query,
                ) ||
              card.owner
                .toLowerCase()
                .includes(
                  query,
                ) ||
              card.serial
                .toLowerCase()
                .includes(
                  query,
                ) ||
              card.tagUid
                .toLowerCase()
                .includes(
                  query,
                ) ||
              card.email
                .toLowerCase()
                .includes(
                  query,
                );

            const matchesStatus =
              statusFilter ===
                "all" ||
              card.status ===
                statusFilter;

            return (
              matchesSearch &&
              matchesStatus
            );
          },
        );

      if (
        sort === "taps"
      ) {
        result =
          [...result].sort(
            (a, b) =>
              b.taps -
              a.taps,
          );
      }

      if (
        sort === "name"
      ) {
        result =
          [...result].sort(
            (a, b) =>
              a.cardName.localeCompare(
                b.cardName,
              ),
          );
      }

      if (
        sort === "newest"
      ) {
        result =
          [...result].sort(
            (a, b) =>
              b.id -
              a.id,
          );
      }

      return result;
    }, [
      cards,
      search,
      statusFilter,
      sort,
    ]);

  /* =======================================================
     AVAILABLE CARDS FOR NFC REGISTRATION
  ======================================================= */

  const linkedCardIds =
    useMemo(
      () =>
        new Set(
          cards.map(
            (card) =>
              card.cardId,
          ),
        ),
      [cards],
    );

  const availableCards =
    useMemo(
      () =>
        smartTapCards.filter(
          (card) =>
            !linkedCardIds.has(
              card.id,
            ),
        ),
      [
        smartTapCards,
        linkedCardIds,
      ],
    );

  /* =======================================================
     CREATE NFC TAG
  ======================================================= */

  const handleCreateCard =
    async (
      event:
        FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault();

      const cardId =
        Number(
          createForm.cardId,
        );

      const tagUid =
        createForm.tagUid
          .trim();

      const serialNumber =
        createForm.serialNumber
          .trim();

      if (
        !Number.isInteger(
          cardId,
        ) ||
        cardId <= 0
      ) {
        toast.error(
          "Select a SmartTap card.",
        );
        return;
      }

      if (!tagUid) {
        toast.error(
          "Enter the NFC tag UID.",
        );
        return;
      }

      try {
        setIsCreating(
          true,
        );

        await createNfcTag(
          {
            card_id:
              cardId,
            tag_uid:
              tagUid,
            serial_number:
              serialNumber ||
              null,
          },
        );

        setCreateForm(
          EMPTY_CREATE_FORM,
        );

        setShowCreateModal(
          false,
        );

        await loadNfcNetwork();

        toast.success(
          "NFC tag registered successfully.",
        );
      } catch (error) {
        console.error(
          "Create NFC failed:",
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to create NFC tag.",
        );
      } finally {
        setIsCreating(
          false,
        );
      }
    };

  /* =======================================================
     TOGGLE ACTIVE / INACTIVE
  ======================================================= */

  const toggleActivation =
    async (
      card: NfcCard,
    ) => {
      try {
        setBusyTagUid(
          card.tagUid,
        );

        await toggleNfcTag(
          card.tagUid,
        );

        await loadNfcNetwork();

        toast.success(
          card.status ===
            "active"
            ? "NFC tag deactivated."
            : "NFC tag activated.",
        );
      } catch (error) {
        console.error(
          "Toggle NFC failed:",
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to change NFC status.",
        );
      } finally {
        setBusyTagUid(
          null,
        );

        setActiveMenuId(
          null,
        );
      }
    };

  /* =======================================================
     DELETE
  ======================================================= */

  const deleteSelectedCard =
    async () => {
      if (!selectedCard) {
        return;
      }

      try {
        setIsDeleting(
          true,
        );

        await deleteNfcTag(
          selectedCard.tagUid,
        );

        setSelectedCard(
          null,
        );

        setShowDeleteModal(
          false,
        );

        await loadNfcNetwork();

        toast.success(
          "NFC tag deleted successfully.",
        );
      } catch (error) {
        console.error(
          "Delete NFC failed:",
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to delete NFC tag.",
        );
      } finally {
        setIsDeleting(
          false,
        );
      }
    };

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh =
    async () => {
      try {
        setIsRefreshing(
          true,
        );

        await loadNfcNetwork(
          true,
        );
      } finally {
        setIsRefreshing(
          false,
        );
      }
    };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="dashboard-page nfc-page">

      {/* ===================================================
          HERO
      =================================================== */}

      <header className="nfc-page__hero">

        <div className="nfc-page__hero-copy">

          <span className="nfc-page__eyebrow">
            <Sparkles
              size={15}
            />

            SmartTap NFC command center
          </span>

          <h1>
            Tap. Connect.
            <br />
            Grow smarter.
          </h1>

          <p>
            Register, activate, monitor and
            protect every SmartTap NFC tag
            using live backend data.
          </p>

          <div className="nfc-page__hero-actions">

            <button
              type="button"
              className="nfc-page__primary-button"
              disabled={
                availableCards.length ===
                0
              }
              onClick={() =>
                setShowCreateModal(
                  true,
                )
              }
            >
              <Plus
                size={18}
              />

              Register NFC tag

              <ArrowRight
                size={18}
              />
            </button>

            <button
              type="button"
              className="nfc-page__secondary-button"
              disabled={
                isRefreshing
              }
              onClick={() =>
                void handleRefresh()
              }
            >
              <RefreshCw
                size={18}
                className={
                  isRefreshing
                    ? "nfc-page__spin"
                    : ""
                }
              />

              {isRefreshing
                ? "Refreshing..."
                : "Refresh network"}
            </button>

          </div>

        </div>

        <div className="nfc-page__hero-visual">

          <span className="nfc-page__hero-glow" />

          <div className="nfc-page__nfc-orb">

            <span className="nfc-page__wave nfc-page__wave--one" />
            <span className="nfc-page__wave nfc-page__wave--two" />
            <span className="nfc-page__wave nfc-page__wave--three" />

            <div>
              <Radio
                size={46}
              />

              <strong>
                LIVE
              </strong>
            </div>

          </div>

          <article className="nfc-page__floating-stat nfc-page__floating-stat--active">

            <Wifi
              size={19}
            />

            <div>
              <strong>
                {
                  stats.active
                }
              </strong>

              <small>
                Active tags
              </small>
            </div>

          </article>

          <article className="nfc-page__floating-stat nfc-page__floating-stat--taps">

            <Zap
              size={19}
            />

            <div>
              <strong>
                {
                  stats.todayTaps
                }
              </strong>

              <small>
                Taps today
              </small>
            </div>

          </article>

          <article className="nfc-page__floating-stat nfc-page__floating-stat--success">

            <ShieldCheck
              size={19}
            />

            <div>
              <strong>
                {
                  stats.successRate
                }%
              </strong>

              <small>
                Active rate
              </small>
            </div>

          </article>

        </div>

      </header>

      {/* ===================================================
          METRICS
      =================================================== */}

      <section className="nfc-page__metrics">

        {[
          {
            label:
              "Total NFC tags",
            value:
              stats.total,
            text:
              "Registered devices",
            icon:
              CreditCard,
            className:
              "purple",
          },

          {
            label:
              "Active tags",
            value:
              stats.active,
            text:
              "Ready for taps",
            icon:
              Wifi,
            className:
              "green",
          },

          {
            label:
              "Taps today",
            value:
              stats.todayTaps,
            text:
              "Recorded NFC events",
            icon:
              Zap,
            className:
              "blue",
          },

          {
            label:
              "Total taps",
            value:
              stats.totalTaps.toLocaleString(
                "en-IN",
              ),
            text:
              "Lifetime interactions",
            icon:
              Activity,
            className:
              "pink",
          },

          {
            label:
              "Inactive",
            value:
              stats.inactive,
            text:
              "Currently disabled",
            icon:
              Ban,
            className:
              "orange",
          },

          {
            label:
              "Cards available",
            value:
              availableCards.length,
            text:
              "Can receive NFC",
            icon:
              UserRound,
            className:
              "gold",
          },
        ].map(
          ({
            label,
            value,
            text,
            icon:
              Icon,
            className,
          }) => (
            <article
              key={
                label
              }
              className={`nfc-page__metric-card nfc-page__metric-card--${className}`}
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

      {/* ===================================================
          TOOLBAR
      =================================================== */}

      <section className="nfc-page__toolbar">

        <label className="nfc-page__search">

          <Search
            size={18}
          />

          <input
            type="search"
            placeholder="Search card, owner, UID or serial..."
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

        <NfcSmartSelect
          label="Status"
          icon={Filter}
          value={
            statusFilter
          }
          onChange={
            setStatusFilter
          }
          options={[
            {
              value:
                "all",
              label:
                "All tags",
              description:
                "View every NFC tag",
              icon:
                Radio,
            },
            {
              value:
                "active",
              label:
                "Active",
              description:
                "Ready for taps",
              icon:
                CheckCircle2,
            },
            {
              value:
                "inactive",
              label:
                "Inactive",
              description:
                "Temporarily disabled",
              icon:
                Ban,
            },
          ]}
        />

        <NfcSmartSelect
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
                "Recently registered",
              icon:
                Radio,
            },
            {
              value:
                "taps",
              label:
                "Most taps",
              description:
                "Highest engagement first",
              icon:
                Zap,
            },
            {
              value:
                "name",
              label:
                "Card name",
              description:
                "Alphabetical order",
              icon:
                CreditCard,
            },
          ]}
        />

        <button
          type="button"
          className="nfc-page__export-button"
          disabled={
            cards.length ===
            0
          }
          onClick={() => {
            exportCsv(
              cards,
            );

            toast.success(
              "NFC data exported.",
            );
          }}
        >
          <Download
            size={18}
          />

          Export CSV
        </button>

      </section>

      {/* ===================================================
          WORKSPACE
      =================================================== */}

      <section className="nfc-page__workspace-grid">

        <div className="nfc-page__card-section">

          <header className="nfc-page__section-header">

            <div>
              <span>
                <Radio
                  size={16}
                />

                Live device network
              </span>

              <h2>
                Premium NFC tags
              </h2>

              <p>
                Every item shown here is loaded
                from the backend NFC table.
              </p>
            </div>

            <b>
              {
                visibleCards.length
              }{" "}
              tags
            </b>

          </header>

          {isLoading ? (
            <div
              style={{
                padding:
                  "64px 24px",
                textAlign:
                  "center",
              }}
            >
              <RefreshCw
                size={30}
                className="nfc-page__spin"
              />

              <h3>
                Loading NFC network...
              </h3>

              <p>
                Reading registered NFC tags and
                analytics from the backend.
              </p>
            </div>
          ) : visibleCards.length ===
            0 ? (
            <div
              style={{
                padding:
                  "64px 24px",
                textAlign:
                  "center",
              }}
            >
              <Radio
                size={34}
              />

              <h3>
                No NFC tags found
              </h3>

              <p>
                Register an NFC tag and link it
                to one of your SmartTap cards.
              </p>
            </div>
          ) : (
            <div className="nfc-page__card-grid">

              {visibleCards.map(
                (card) => (
                  <article
                    key={
                      card.id
                    }
                    className={`nfc-device-card nfc-device-card--${card.color}`}
                  >

                    <div className="nfc-device-card__shine" />

                    <header>

                      <span>
                        <Wifi
                          size={21}
                        />
                      </span>

                      <div>
                        <small>
                          {
                            card.serial
                          }
                        </small>

                        <strong>
                          {
                            card.cardName
                          }
                        </strong>
                      </div>

                      <span
                        className={`nfc-device-card__status nfc-device-card__status--${card.status}`}
                      >
                        {
                          card.status
                        }
                      </span>

                      <div className="nfc-device-card__menu-wrap">

                        <button
                          type="button"
                          className="nfc-device-card__menu-button"
                          aria-label={`Open ${card.cardName} actions`}
                          onClick={() =>
                            setActiveMenuId(
                              (
                                current,
                              ) =>
                                current ===
                                card.id
                                  ? null
                                  : card.id,
                            )
                          }
                        >
                          <MoreHorizontal
                            size={18}
                          />
                        </button>

                        {activeMenuId ===
                          card.id && (
                          <div
                            ref={
                              menuRef
                            }
                            className="nfc-device-card__menu"
                          >

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCard(
                                  card,
                                );
                                setActiveMenuId(
                                  null,
                                );
                              }}
                            >
                              <Eye
                                size={15}
                              />
                              View details
                            </button>

                            <button
                              type="button"
                              disabled={
                                busyTagUid ===
                                card.tagUid
                              }
                              onClick={() =>
                                void toggleActivation(
                                  card,
                                )
                              }
                            >
                              {card.status ===
                              "inactive" ? (
                                <Wifi
                                  size={15}
                                />
                              ) : (
                                <Ban
                                  size={15}
                                />
                              )}

                              {card.status ===
                              "inactive"
                                ? "Activate"
                                : "Deactivate"}
                            </button>

                            <button
                              type="button"
                              className="nfc-device-card__menu-delete"
                              onClick={() => {
                                setSelectedCard(
                                  card,
                                );
                                setShowDeleteModal(
                                  true,
                                );
                                setActiveMenuId(
                                  null,
                                );
                              }}
                            >
                              <Trash2
                                size={15}
                              />
                              Delete
                            </button>

                          </div>
                        )}

                      </div>

                    </header>

                    <div className="nfc-device-card__owner">

                      <span>
                        {getInitials(
                          card.owner,
                        )}
                      </span>

                      <div>
                        <small>
                          Profile owner
                        </small>

                        <strong>
                          {
                            card.owner
                          }
                        </strong>
                      </div>

                    </div>

                    <div className="nfc-device-card__stats">

                      <article>
                        <Zap
                          size={16}
                        />

                        <div>
                          <small>
                            Total taps
                          </small>

                          <strong>
                            {card.taps.toLocaleString(
                              "en-IN",
                            )}
                          </strong>
                        </div>
                      </article>

                      <article>
                        <Activity
                          size={16}
                        />

                        <div>
                          <small>
                            Today
                          </small>

                          <strong>
                            {
                              card.todayTaps
                            }
                          </strong>
                        </div>
                      </article>

                      <article>
                        <Radio
                          size={16}
                        />

                        <div>
                          <small>
                            Tag UID
                          </small>

                          <strong
                            title={
                              card.tagUid
                            }
                          >
                            {card.tagUid.length >
                            10
                              ? `${card.tagUid.slice(
                                  0,
                                  8,
                                )}…`
                              : card.tagUid}
                          </strong>
                        </div>
                      </article>

                    </div>

                    <footer>

                      <div>
                        <small>
                          Last tap
                        </small>

                        <strong>
                          {
                            card.lastTap
                          }
                        </strong>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCard(
                            card,
                          )
                        }
                      >
                        View details

                        <ChevronRight
                          size={16}
                        />
                      </button>

                    </footer>

                  </article>
                ),
              )}

            </div>
          )}

        </div>

        {/* =================================================
            INSIGHTS
        ================================================= */}

        <aside className="nfc-page__insight-panel">

          <header>
            <span>
              <ShieldCheck
                size={21}
              />
            </span>

            <div>
              <small>
                NFC intelligence
              </small>

              <h2>
                Live device insights
              </h2>
            </div>
          </header>

          <article className="nfc-page__insight-card nfc-page__insight-card--warning">

            <Ban
              size={18}
            />

            <div>
              <strong>
                {
                  stats.inactive
                }{" "}
                inactive tag
                {stats.inactive ===
                1
                  ? ""
                  : "s"}
              </strong>

              <small>
                Reactivate them when they are
                ready for use.
              </small>
            </div>

          </article>

          <article className="nfc-page__insight-card nfc-page__insight-card--success">

            <Zap
              size={18}
            />

            <div>
              <strong>
                {
                  stats.todayTaps
                }{" "}
                NFC tap
                {stats.todayTaps ===
                1
                  ? ""
                  : "s"}{" "}
                today
              </strong>

              <small>
                Calculated from NFC_TAP analytics
                events.
              </small>
            </div>

          </article>

          <article className="nfc-page__insight-card nfc-page__insight-card--purple">

            <Activity
              size={18}
            />

            <div>
              <strong>
                {
                  stats.totalTaps
                }{" "}
                lifetime taps
              </strong>

              <small>
                Combined across all linked
                SmartTap cards.
              </small>
            </div>

          </article>

          <button
            type="button"
            className="nfc-page__aigo-button"
            onClick={() =>
              toast.success(
                "NFC backend data is up to date.",
              )
            }
          >
            Check network

            <ArrowRight
              size={17}
            />
          </button>

        </aside>

      </section>

      {/* ===================================================
          DETAILS DRAWER
      =================================================== */}

      {selectedCard && (
        <div
          className="nfc-page__drawer-backdrop"
          role="presentation"
          onMouseDown={(
            event,
          ) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedCard(
                null,
              );
            }
          }}
        >

          <aside className="nfc-page__drawer">

            <header>

              <span>
                <Wifi
                  size={23}
                />
              </span>

              <div>
                <small>
                  NFC tag profile
                </small>

                <h2>
                  {
                    selectedCard.cardName
                  }
                </h2>

                <p>
                  {
                    selectedCard.serial
                  }
                </p>
              </div>

              <button
                type="button"
                aria-label="Close NFC details"
                onClick={() =>
                  setSelectedCard(
                    null,
                  )
                }
              >
                <X
                  size={20}
                />
              </button>

            </header>

            <section
              className={`nfc-page__drawer-card nfc-page__drawer-card--${selectedCard.color}`}
            >

              <span className="nfc-page__drawer-card-wave" />

              <div>
                <Wifi
                  size={28}
                />

                <small>
                  SMARTTAP NFC
                </small>
              </div>

              <h3>
                {
                  selectedCard.cardName
                }
              </h3>

              <p>
                {
                  selectedCard.owner
                }
              </p>

              <footer>
                <span>
                  {
                    selectedCard.tagUid
                  }
                </span>

                <b>
                  {
                    selectedCard.status
                  }
                </b>
              </footer>

            </section>

            <section className="nfc-page__drawer-actions">

              <button
                type="button"
                disabled={
                  busyTagUid ===
                  selectedCard.tagUid
                }
                onClick={() =>
                  void toggleActivation(
                    selectedCard,
                  )
                }
              >
                {selectedCard.status ===
                "inactive" ? (
                  <Wifi
                    size={17}
                  />
                ) : (
                  <Ban
                    size={17}
                  />
                )}

                {selectedCard.status ===
                "inactive"
                  ? "Activate"
                  : "Deactivate"}
              </button>

            </section>

            <section className="nfc-page__drawer-info">

              {[
                [
                  "Owner",
                  selectedCard.owner,
                ],
                [
                  "Email",
                  selectedCard.email ||
                    "Not provided",
                ],
                [
                  "Tag UID",
                  selectedCard.tagUid,
                ],
                [
                  "Serial",
                  selectedCard.serial,
                ],
                [
                  "Registered",
                  selectedCard.assignedAt,
                ],
                [
                  "Last tap",
                  selectedCard.lastTap,
                ],
              ].map(
                ([
                  label,
                  value,
                ]) => (
                  <article
                    key={
                      label
                    }
                  >
                    <small>
                      {
                        label
                      }
                    </small>

                    <strong>
                      {
                        value
                      }
                    </strong>
                  </article>
                ),
              )}

            </section>

            <section className="nfc-page__timeline">

              <header>

                <History
                  size={17}
                />

                <div>
                  <small>
                    Device journey
                  </small>

                  <h3>
                    Activity timeline
                  </h3>
                </div>

              </header>

              <div>

                {selectedCard.history.map(
                  (
                    item,
                  ) => (
                    <article
                      key={
                        item.id
                      }
                    >

                      <span>
                        <Check
                          size={14}
                        />
                      </span>

                      <div>
                        <strong>
                          {
                            item.action
                          }
                        </strong>

                        <small>
                          {
                            item.detail
                          }
                        </small>

                        <time>
                          {
                            item.time
                          }
                        </time>
                      </div>

                    </article>
                  ),
                )}

              </div>

            </section>

            <footer className="nfc-page__drawer-footer">

              <button
                type="button"
                className="nfc-page__drawer-delete"
                onClick={() =>
                  setShowDeleteModal(
                    true,
                  )
                }
              >
                <Trash2
                  size={17}
                />

                Delete NFC tag
              </button>

            </footer>

          </aside>

        </div>
      )}

      {/* ===================================================
          CREATE MODAL
      =================================================== */}

      {showCreateModal && (
        <div className="nfc-page__modal-backdrop">

          <section className="nfc-page__modal">

            <header>

              <span>
                <Plus
                  size={22}
                />
              </span>

              <div>
                <small>
                  NFC registration
                </small>

                <h2>
                  Register NFC tag
                </h2>

                <p>
                  Link a physical NFC tag to one
                  of your existing SmartTap
                  cards.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowCreateModal(
                    false,
                  )
                }
              >
                <X
                  size={20}
                />
              </button>

            </header>

            <form
              onSubmit={
                handleCreateCard
              }
            >

              <label>
                SmartTap card

                <select
                  required
                  value={
                    createForm.cardId
                  }
                  onChange={(
                    event,
                  ) =>
                    setCreateForm(
                      (
                        current,
                      ) => ({
                        ...current,
                        cardId:
                          event
                            .target
                            .value,
                      }),
                    )
                  }
                >
                  <option value="">
                    Select a card
                  </option>

                  {availableCards.map(
                    (
                      card,
                    ) => (
                      <option
                        key={
                          card.id
                        }
                        value={
                          card.id
                        }
                      >
                        {
                          card.card_name
                        }
                      </option>
                    ),
                  )}
                </select>
              </label>

              <label>
                NFC tag UID

                <input
                  required
                  value={
                    createForm.tagUid
                  }
                  placeholder="Example: 04AABBCCDDEE"
                  onChange={(
                    event,
                  ) =>
                    setCreateForm(
                      (
                        current,
                      ) => ({
                        ...current,
                        tagUid:
                          event
                            .target
                            .value,
                      }),
                    )
                  }
                />
              </label>

              <label>
                Serial number

                <input
                  value={
                    createForm.serialNumber
                  }
                  placeholder="Optional hardware serial"
                  onChange={(
                    event,
                  ) =>
                    setCreateForm(
                      (
                        current,
                      ) => ({
                        ...current,
                        serialNumber:
                          event
                            .target
                            .value,
                      }),
                    )
                  }
                />
              </label>

              <fieldset>

                <legend>
                  Card color
                </legend>

                <div className="nfc-page__color-picker">

                  {NFC_COLORS.map(
                    (
                      color,
                    ) => (
                      <button
                        key={
                          color
                        }
                        type="button"
                        className={
                          createForm.color ===
                          color
                            ? `nfc-page__color nfc-page__color--${color} nfc-page__color--active`
                            : `nfc-page__color nfc-page__color--${color}`
                        }
                        aria-label={`Select ${color}`}
                        onClick={() =>
                          setCreateForm(
                            (
                              current,
                            ) => ({
                              ...current,
                              color,
                            }),
                          )
                        }
                      >
                        {createForm.color ===
                          color && (
                          <Check
                            size={14}
                          />
                        )}
                      </button>
                    ),
                  )}

                </div>

              </fieldset>

              <footer>

                <button
                  type="button"
                  className="nfc-page__modal-secondary"
                  disabled={
                    isCreating
                  }
                  onClick={() =>
                    setShowCreateModal(
                      false,
                    )
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="nfc-page__primary-button"
                  disabled={
                    isCreating
                  }
                >
                  {isCreating
                    ? "Registering..."
                    : "Register tag"}

                  <ArrowRight
                    size={17}
                  />
                </button>

              </footer>

            </form>

          </section>

        </div>
      )}

      {/* ===================================================
          DELETE MODAL
      =================================================== */}

      {showDeleteModal &&
        selectedCard && (
        <div className="nfc-page__modal-backdrop">

          <section className="nfc-page__modal nfc-page__modal--small nfc-page__modal--danger">

            <header>

              <span>
                <Trash2
                  size={22}
                />
              </span>

              <div>
                <small>
                  Permanent action
                </small>

                <h2>
                  Delete NFC tag?
                </h2>

                <p>
                  “
                  {
                    selectedCard.cardName
                  }
                  ” will be unlinked from NFC UID{" "}
                  {
                    selectedCard.tagUid
                  }.
                </p>
              </div>

            </header>

            <footer>

              <button
                type="button"
                className="nfc-page__modal-secondary"
                disabled={
                  isDeleting
                }
                onClick={() =>
                  setShowDeleteModal(
                    false,
                  )
                }
              >
                Keep tag
              </button>

              <button
                type="button"
                className="nfc-page__danger-button"
                disabled={
                  isDeleting
                }
                onClick={() =>
                  void deleteSelectedCard()
                }
              >
                <Trash2
                  size={17}
                />

                {isDeleting
                  ? "Deleting..."
                  : "Delete tag"}
              </button>

            </footer>

          </section>

        </div>
      )}

      {/* ===================================================
          HELP
      =================================================== */}

      <button
        type="button"
        className="nfc-page__help"
        onClick={() =>
          toast.success(
            `Logged-in profile: ${
              profile
                ?.full_name ||
              "SmartTap user"
            }`,
          )
        }
      >
        <CircleHelp
          size={19}
        />

        NFC support
      </button>

    </div>
  );
}
