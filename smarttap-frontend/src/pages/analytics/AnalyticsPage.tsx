import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarDays,
  ContactRound,
  Download,
  Eye,
  Filter,
  Globe2,
  MousePointerClick,
  Nfc,
  QrCode,
  RefreshCw,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  TrendingUp,
  UserPlus,
  UsersRound,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useNavigate,
} from "react-router-dom";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { SmartSelect } from "../../components/ui/SmartSelect";

import {
  getCardAnalytics,
  type AnalyticsEvent as BackendAnalyticsEvent,
} from "../../services/api/analyticsApi";

import {
  getMySmartTapCards,
  type SmartTapCard,
} from "../../services/api/cardApi";

import {
  getLeads,
  type BackendLead,
} from "../../services/api/leadApi";

import {
  getCustomers,
  type BackendCustomer,
} from "../../services/api/customerApi";

import "./AnalyticsPage.css";

type AnalyticsRange =
  | "7d"
  | "30d"
  | "90d";

type AnalyticsEventType =
  | "view"
  | "qr"
  | "nfc"
  | "contact"
  | "share"
  | "lead"
  | "website"
  | "call";

type AnalyticsEvent = {
  id: string;
  cardId: string;
  cardName: string;
  type: AnalyticsEventType;
  device: "mobile" | "desktop" | "tablet";
  source:
    | "direct"
    | "qr"
    | "nfc"
    | "social"
    | "website";
  createdAt: string;
};

type PublishedCard = {
  id: string;
  cardName: string;
  slug: string;
  isActive: boolean;
};

type Lead = {
  id: string;
  cardId: string;
  createdAt: string;
};

type Customer = {
  id: string;
  createdAt: string;
};

type DayPoint = {
  label: string;
  dateKey: string;
  views: number;
  interactions: number;
};

type MetricCard = {
  label: string;
  value: number;
  icon: typeof Eye;
  tone:
    | "violet"
    | "blue"
    | "green"
    | "orange"
    | "pink"
    | "gold";
  helper: string;
};

const RANGE_OPTIONS: Array<{
  value: AnalyticsRange;
  label: string;
}> = [
  {
    value: "7d",
    label: "Last 7 days",
  },
  {
    value: "30d",
    label: "Last 30 days",
  },
  {
    value: "90d",
    label: "Last 90 days",
  },
];

function normalizeEventType(
  value: string,
): AnalyticsEventType {
  switch (value.toUpperCase()) {
    case "VIEW":
      return "view";

    case "QR_SCAN":
      return "qr";

    case "NFC_TAP":
      return "nfc";

    case "CONTACT_SAVE":
    case "VCARD_DOWNLOAD":
    case "EMAIL_CLICK":
    case "WHATSAPP_CLICK":
      return "contact";

    case "SHARE":
      return "share";

    case "LEAD":
    case "LEAD_CAPTURE":
      return "lead";

    case "WEBSITE_CLICK":
      return "website";

    case "PHONE_CLICK":
      return "call";

    default:
      return "view";
  }
}

function normalizeDevice(
  value?: string | null,
): "mobile" | "desktop" | "tablet" {
  const device =
    value?.trim().toLowerCase();

  if (device === "mobile") {
    return "mobile";
  }

  if (device === "tablet") {
    return "tablet";
  }

  return "desktop";
}

function normalizeSource(
  eventType: string,
):
  | "direct"
  | "qr"
  | "nfc"
  | "social"
  | "website" {
  switch (eventType.toUpperCase()) {
    case "QR_SCAN":
      return "qr";

    case "NFC_TAP":
      return "nfc";

    case "WEBSITE_CLICK":
      return "website";

    case "SHARE":
      return "social";

    default:
      return "direct";
  }
}

function mapBackendAnalyticsEvent(
  event: BackendAnalyticsEvent,
  card: SmartTapCard,
): AnalyticsEvent {
  return {
    id: String(event.id),
    cardId: String(event.card_id),
    cardName:
      card.card_name?.trim() ||
      "Untitled Smart Card",
    type: normalizeEventType(
      event.event_type,
    ),
    device: normalizeDevice(
      event.device,
    ),
    source: normalizeSource(
      event.event_type,
    ),
    createdAt: event.created_at,
  };
}

function mapBackendLead(
  lead: BackendLead,
): Lead {
  return {
    id: String(lead.id),
    cardId: String(lead.card_id),
    createdAt: lead.created_at,
  };
}

function mapBackendCustomer(
  customer: BackendCustomer,
): Customer {
  return {
    id: String(customer.id),
    createdAt: customer.created_at,
  };
}

function getRangeDays(
  range: AnalyticsRange,
): number {
  if (range === "7d") {
    return 7;
  }

  if (range === "30d") {
    return 30;
  }

  return 90;
}

function startOfDay(
  date: Date,
): Date {
  const value =
    new Date(date);

  value.setHours(0, 0, 0, 0);

  return value;
}

function toDateKey(
  date: Date,
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, "0");

  const day =
    String(
      date.getDate(),
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatNumber(
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      notation:
        value >= 10000
          ? "compact"
          : "standard",
      maximumFractionDigits: 1,
    },
  ).format(value);
}

function formatDateTime(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

function getEventLabel(
  type: AnalyticsEventType,
): string {
  if (type === "view") {
    return "Profile viewed";
  }

  if (type === "qr") {
    return "QR code scanned";
  }

  if (type === "nfc") {
    return "NFC card tapped";
  }

  if (type === "contact") {
    return "Contact saved";
  }

  if (type === "share") {
    return "Card shared";
  }

  if (type === "lead") {
    return "Lead captured";
  }

  if (type === "website") {
    return "Website opened";
  }

  return "Call action clicked";
}

function buildDayPoints(
  events: AnalyticsEvent[],
  days: number,
): DayPoint[] {
  const today =
    startOfDay(new Date());

  return Array.from(
    {
      length: days,
    },
    (_, index) => {
      const date =
        new Date(today);

      date.setDate(
        today.getDate() -
          (days - index - 1),
      );

      const dateKey =
        toDateKey(date);

      const dayEvents =
        events.filter(
          (event) =>
            toDateKey(
              new Date(
                event.createdAt,
              ),
            ) === dateKey,
        );

      return {
        dateKey,
        label:
          days <= 7
            ? new Intl.DateTimeFormat(
                "en-IN",
                {
                  weekday: "short",
                },
              ).format(date)
            : new Intl.DateTimeFormat(
                "en-IN",
                {
                  day: "2-digit",
                  month: "short",
                },
              ).format(date),
        views:
          dayEvents.filter(
            (event) =>
              event.type === "view",
          ).length,
        interactions:
          dayEvents.filter(
            (event) =>
              event.type !== "view",
          ).length,
      };
    },
  );
}

export function AnalyticsPage() {
  const navigate = useNavigate();

  const [events, setEvents] =
    useState<AnalyticsEvent[]>([]);

  const [cards, setCards] =
    useState<PublishedCard[]>([]);

  const [leads, setLeads] =
    useState<Lead[]>([]);

  const [customers, setCustomers] =
    useState<Customer[]>([]);

  const [range, setRange] =
    useState<AnalyticsRange>("30d");

  const [selectedCardId, setSelectedCardId] =
    useState("all");

  const [searchQuery, setSearchQuery] =
    useState("");

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const loadAnalytics = async ({
    showRefreshState = false,
  }: {
    showRefreshState?: boolean;
  } = {}) => {
    if (showRefreshState) {
      setIsRefreshing(true);
    }

    try {
      const [
        backendCards,
        backendLeads,
        backendCustomers,
      ] = await Promise.all([
        getMySmartTapCards(),
        getLeads(),
        getCustomers(),
      ]);

      const activeCards =
        backendCards.filter(
          (card) =>
            card.is_active &&
            card.is_public,
        );

      setCards(
        activeCards.map(
          (card) => ({
            id: String(card.id),
            cardName:
              card.card_name,
            slug: card.slug,
            isActive:
              card.is_active,
          }),
        ),
      );

      setLeads(
        backendLeads.map(
          mapBackendLead,
        ),
      );

      setCustomers(
        backendCustomers.map(
          mapBackendCustomer,
        ),
      );

      const eventGroups =
        await Promise.all(
          activeCards.map(
            async (card) => {
              try {
                const cardEvents =
                  await getCardAnalytics(
                    card.id,
                  );

                return cardEvents.map(
                  (event) =>
                    mapBackendAnalyticsEvent(
                      event,
                      card,
                    ),
                );
              } catch (error) {
                console.error(
                  `Unable to load analytics for card ${card.id}:`,
                  error,
                );

                return [];
              }
            },
          ),
        );

      setEvents(
        eventGroups.flat(),
      );

      if (
        selectedCardId !== "all" &&
        !activeCards.some(
          (card) =>
            String(card.id) ===
            selectedCardId,
        )
      ) {
        setSelectedCardId("all");
      }

      if (showRefreshState) {
        toast.success(
          "Analytics refreshed from backend.",
        );
      }
    } catch (error) {
      console.error(
        "Analytics loading failed:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load analytics.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadAnalytics();

    const syncAnalytics = () => {
      void loadAnalytics();
    };

    window.addEventListener(
      "focus",
      syncAnalytics,
    );

    return () => {
      window.removeEventListener(
        "focus",
        syncAnalytics,
      );
    };
  }, []);

  const filteredEvents =
    useMemo(() => {
      const cutoff =
        startOfDay(new Date());

      cutoff.setDate(
        cutoff.getDate() -
          getRangeDays(range) +
          1,
      );

      return events.filter(
        (event) => {
          const matchesRange =
            new Date(
              event.createdAt,
            ) >= cutoff;

          const matchesCard =
            selectedCardId ===
              "all" ||
            event.cardId ===
              selectedCardId;

          return (
            matchesRange &&
            matchesCard
          );
        },
      );
    }, [
      events,
      range,
      selectedCardId,
    ]);

  const leadCount =
    useMemo(() => {
      const cutoff =
        startOfDay(new Date());

      cutoff.setDate(
        cutoff.getDate() -
          getRangeDays(range) +
          1,
      );

      return leads.filter(
        (lead) => {
          const matchesRange =
            !lead.createdAt ||
            new Date(
              lead.createdAt,
            ) >= cutoff;

          const matchesCard =
            selectedCardId ===
              "all" ||
            lead.cardId ===
              selectedCardId;

          return (
            matchesRange &&
            matchesCard
          );
        },
      ).length;
    }, [
      leads,
      range,
      selectedCardId,
    ]);

  const metrics =
    useMemo<MetricCard[]>(() => [
      {
        label:
          "Profile views",
        value:
          filteredEvents.filter(
            (event) =>
              event.type === "view",
          ).length,
        icon: Eye,
        tone: "violet",
        helper:
          "Total public profile visits",
      },
      {
        label: "QR scans",
        value:
          filteredEvents.filter(
            (event) =>
              event.type === "qr",
          ).length,
        icon: QrCode,
        tone: "blue",
        helper:
          "Dynamic QR interactions",
      },
      {
        label: "NFC taps",
        value:
          filteredEvents.filter(
            (event) =>
              event.type === "nfc",
          ).length,
        icon: Nfc,
        tone: "green",
        helper:
          "Physical SmartTap interactions",
      },
      {
        label:
          "Contact saves",
        value:
          filteredEvents.filter(
            (event) =>
              event.type ===
              "contact",
          ).length,
        icon: ContactRound,
        tone: "orange",
        helper:
          "VCF contact downloads",
      },
      {
        label: "Shares",
        value:
          filteredEvents.filter(
            (event) =>
              event.type ===
              "share",
          ).length,
        icon: Share2,
        tone: "pink",
        helper:
          "Profile sharing actions",
      },
      {
        label:
          "Leads captured",
        value: leadCount,
        icon: UserPlus,
        tone: "gold",
        helper:
          "New business opportunities",
      },
    ], [
      filteredEvents,
      leadCount,
    ]);

  const dayPoints =
    useMemo(
      () =>
        buildDayPoints(
          filteredEvents,
          getRangeDays(range),
        ),
      [
        filteredEvents,
        range,
      ],
    );

  const chartPoints =
    useMemo(() => {
      if (
        dayPoints.length <= 14
      ) {
        return dayPoints;
      }

      const interval =
        Math.ceil(
          dayPoints.length / 12,
        );

      return dayPoints.filter(
        (_, index) =>
          index % interval === 0 ||
          index ===
            dayPoints.length - 1,
      );
    }, [dayPoints]);

  const maxChartValue =
    Math.max(
      1,
      ...chartPoints.map(
        (point) =>
          point.views +
          point.interactions,
      ),
    );

  const sourceBreakdown =
    useMemo(() => {
      const sources = [
        "direct",
        "qr",
        "nfc",
        "social",
        "website",
      ] as const;

      const total =
        Math.max(
          filteredEvents.length,
          1,
        );

      return sources
        .map((source) => {
          const value =
            filteredEvents.filter(
              (event) =>
                event.source ===
                source,
            ).length;

          return {
            source,
            value,
            percentage:
              Math.round(
                (value / total) *
                  100,
              ),
          };
        })
        .sort(
          (first, second) =>
            second.value -
            first.value,
        );
    }, [filteredEvents]);

  const deviceBreakdown =
    useMemo(() => {
      const devices = [
        "mobile",
        "desktop",
        "tablet",
      ] as const;

      const total =
        Math.max(
          filteredEvents.length,
          1,
        );

      return devices.map(
        (device) => {
          const value =
            filteredEvents.filter(
              (event) =>
                event.device ===
                device,
            ).length;

          return {
            device,
            value,
            percentage:
              Math.round(
                (value / total) *
                  100,
              ),
          };
        },
      );
    }, [filteredEvents]);

  const topCards =
    useMemo(() => {
      return cards
        .map((card) => {
          const cardEvents =
            filteredEvents.filter(
              (event) =>
                event.cardId ===
                card.id,
            );

          return {
            id: card.id,
            slug: card.slug,
            name:
              card.cardName?.trim() ||
              "Untitled Smart Card",
            views:
              cardEvents.filter(
                (event) =>
                  event.type ===
                  "view",
              ).length,
            interactions:
              cardEvents.filter(
                (event) =>
                  event.type !==
                  "view",
              ).length,
          };
        })
        .sort(
          (first, second) =>
            second.views +
              second.interactions -
            (first.views +
              first.interactions),
        )
        .slice(0, 4);
    }, [
      cards,
      filteredEvents,
    ]);

  const recentActivity =
    useMemo(() => {
      const normalizedSearch =
        searchQuery
          .trim()
          .toLowerCase();

      return [...filteredEvents]
        .sort(
          (first, second) =>
            new Date(
              second.createdAt,
            ).getTime() -
            new Date(
              first.createdAt,
            ).getTime(),
        )
        .filter((event) =>
          [
            getEventLabel(
              event.type,
            ),
            event.cardName,
            event.source,
            event.device,
          ]
            .join(" ")
            .toLowerCase()
            .includes(
              normalizedSearch,
            ),
        )
        .slice(0, 12);
    }, [
      filteredEvents,
      searchQuery,
    ]);

  const totalInteractions =
    filteredEvents.filter(
      (event) =>
        event.type !== "view",
    ).length;

  const conversionRate =
    filteredEvents.length > 0
      ? Math.round(
          (leadCount /
            filteredEvents.length) *
            100,
        )
      : 0;

  const handleExport = () => {
    const header = [
      "Card",
      "Event",
      "Source",
      "Device",
      "Created At",
    ];

    const rows =
      filteredEvents.map(
        (event) => [
          event.cardName,
          getEventLabel(
            event.type,
          ),
          event.source,
          event.device,
          event.createdAt,
        ],
      );

    const csv = [
      header,
      ...rows,
    ]
      .map((row) =>
        row
          .map((cell) =>
            `"${String(cell).replace(
              /"/g,
              '""',
            )}"`,
          )
          .join(","),
      )
      .join("\n");

    const blob =
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      });

    const objectUrl =
      URL.createObjectURL(blob);

    const anchor =
      document.createElement("a");

    anchor.href = objectUrl;
    anchor.download =
      "smarttap-analytics.csv";

    document.body.appendChild(
      anchor,
    );

    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(
      objectUrl,
    );

    toast.success(
      "Analytics CSV exported.",
    );
  };

  return (
    <div className="dashboard-page analytics-page">
      <header className="dashboard-page__header analytics-page__header">
        <div className="dashboard-page__heading">
          <span className="dashboard-page__eyebrow">
            <Sparkles
              size={15}
              aria-hidden="true"
            />
            SmartTap intelligence
          </span>

          <h1 className="dashboard-page__title">
            Analytics Dashboard
          </h1>

          <p className="dashboard-page__description">
            Understand profile engagement, QR
            scans, NFC taps and business growth
            from one premium analytics workspace.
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
                    ? "analytics-page__refresh-icon analytics-page__refresh-icon--active"
                    : "analytics-page__refresh-icon"
                }
                aria-hidden="true"
              />
            }
            disabled={isRefreshing}
            onClick={() => {
              void loadAnalytics({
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
            variant="secondary"
            leftIcon={
              <Download
                size={18}
                aria-hidden="true"
              />
            }
            disabled={
              filteredEvents.length ===
              0
            }
            onClick={
              handleExport
            }
          >
            Export report
          </SmartButton>
        </div>
      </header>

      <section className="analytics-page__filters dashboard-surface">
        <SmartSelect
          ariaLabel="Select analytics date range"
          value={range}
          leftIcon={
            <CalendarDays
              size={18}
              aria-hidden="true"
            />
          }
          options={RANGE_OPTIONS}
          onChange={(value) =>
            setRange(
              value as AnalyticsRange,
            )
          }
        />

        <SmartSelect
          ariaLabel="Select SmartTap card"
          value={selectedCardId}
          leftIcon={
            <Filter
              size={18}
              aria-hidden="true"
            />
          }
          options={[
            {
              value: "all",
              label: "All smart cards",
            },
            ...cards.map(
              (card) => ({
                value: card.id,
                label:
                  card.cardName?.trim() ||
                  "Untitled Smart Card",
              }),
            ),
          ]}
          onChange={
            setSelectedCardId
          }
        />

        <div className="analytics-page__filter-summary">
          <span>
            <Activity
              size={17}
              aria-hidden="true"
            />
          </span>

          <div>
            <small>
              Total interactions
            </small>
            <strong>
              {formatNumber(
                totalInteractions,
              )}
            </strong>
          </div>
        </div>

        <div className="analytics-page__filter-summary">
          <span>
            <TrendingUp
              size={17}
              aria-hidden="true"
            />
          </span>

          <div>
            <small>
              Lead conversion
            </small>
            <strong>
              {conversionRate}%
            </strong>
          </div>
        </div>
      </section>

      <section className="analytics-page__metrics-grid">
        {metrics.map(
          (metric) => {
            const Icon =
              metric.icon;

            return (
              <article
                key={metric.label}
                className={`analytics-page__metric-card analytics-page__metric-card--${metric.tone}`}
              >
                <span>
                  <Icon
                    size={24}
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <small>
                    {metric.label}
                  </small>

                  <strong>
                    {formatNumber(
                      metric.value,
                    )}
                  </strong>

                  <p>
                    {metric.helper}
                  </p>
                </div>
              </article>
            );
          },
        )}
      </section>

      <section className="analytics-page__main-grid">
        <article className="analytics-page__chart-card dashboard-surface">
          <header>
            <div>
              <span>
                <BarChart3
                  size={16}
                  aria-hidden="true"
                />
                Performance trend
              </span>

              <h2>
                Views and interactions
              </h2>

              <p>
                Daily engagement across your
                selected SmartTap cards.
              </p>
            </div>

            <div className="analytics-page__chart-legend">
              <span>
                <i className="analytics-page__legend-dot analytics-page__legend-dot--views" />
                Views
              </span>

              <span>
                <i className="analytics-page__legend-dot analytics-page__legend-dot--interactions" />
                Interactions
              </span>
            </div>
          </header>

          <div className="analytics-page__chart">
            {chartPoints.map(
              (point) => (
                <div
                  key={point.dateKey}
                  className="analytics-page__chart-column"
                >
                  <div className="analytics-page__bars">
                    <i
                      className="analytics-page__bar analytics-page__bar--views"
                      style={{
                        height: `${Math.max(
                          8,
                          (point.views /
                            maxChartValue) *
                            100,
                        )}%`,
                      }}
                    />

                    <i
                      className="analytics-page__bar analytics-page__bar--interactions"
                      style={{
                        height: `${Math.max(
                          8,
                          (point.interactions /
                            maxChartValue) *
                            100,
                        )}%`,
                      }}
                    />
                  </div>

                  <small>
                    {point.label}
                  </small>
                </div>
              ),
            )}
          </div>

          {filteredEvents.length ===
            0 && (
            <div className="analytics-page__chart-empty">
              <BarChart3
                size={32}
                aria-hidden="true"
              />

              <strong>
                No analytics events yet
              </strong>

              <p>
                Profile views, QR scans and NFC
                taps will appear here once event
                tracking is connected.
              </p>
            </div>
          )}
        </article>

        <aside className="analytics-page__insights-column">
          <article className="analytics-page__breakdown-card dashboard-surface">
            <header>
              <span>
                <Globe2
                  size={16}
                  aria-hidden="true"
                />
                Traffic sources
              </span>

              <h2>
                Where visitors come from
              </h2>
            </header>

            <div className="analytics-page__progress-list">
              {sourceBreakdown.map(
                (item) => (
                  <article
                    key={item.source}
                  >
                    <div>
                      <strong>
                        {item.source}
                      </strong>
                      <span>
                        {item.percentage}%
                      </span>
                    </div>

                    <div className="analytics-page__progress-track">
                      <i
                        style={{
                          width: `${item.percentage}%`,
                        }}
                      />
                    </div>
                  </article>
                ),
              )}
            </div>
          </article>

          <article className="analytics-page__breakdown-card dashboard-surface">
            <header>
              <span>
                <Smartphone
                  size={16}
                  aria-hidden="true"
                />
                Device usage
              </span>

              <h2>
                Visitor devices
              </h2>
            </header>

            <div className="analytics-page__device-grid">
              {deviceBreakdown.map(
                (item) => (
                  <article
                    key={item.device}
                  >
                    <span>
                      <Smartphone
                        size={20}
                        aria-hidden="true"
                      />
                    </span>

                    <small>
                      {item.device}
                    </small>

                    <strong>
                      {item.percentage}%
                    </strong>
                  </article>
                ),
              )}
            </div>
          </article>
        </aside>
      </section>

      <section className="analytics-page__secondary-grid">
        <article className="analytics-page__top-cards dashboard-surface">
          <header>
            <div>
              <span>
                <TrendingUp
                  size={16}
                  aria-hidden="true"
                />
                Card performance
              </span>

              <h2>
                Top-performing cards
              </h2>
            </div>
          </header>

          <div className="analytics-page__top-card-list">
            {topCards.length > 0 ? (
              topCards.map(
                (
                  card,
                  index,
                ) => (
                  <button
                    key={card.id}
                    type="button"
                    className="analytics-page__top-card-button"
                    onClick={() => {
                      if (!card.slug) {
                        toast.error(
                          "Public card link is unavailable.",
                        );
                        return;
                      }

                      navigate(
                        `/card/${encodeURIComponent(
                          card.slug,
                        )}`,
                      );
                    }}
                  >
                    <span>
                      {index + 1}
                    </span>

                    <div>
                      <strong>
                        {card.name}
                      </strong>

                      <small>
                        {card.views} views ·{" "}
                        {card.interactions} interactions
                      </small>
                    </div>

                    <ArrowRight
                      size={17}
                      aria-hidden="true"
                    />
                  </button>
                ),
              )
            ) : (
              <div className="analytics-page__small-empty">
                <UsersRound
                  size={28}
                  aria-hidden="true"
                />

                <strong>
                  No active cards yet
                </strong>

                <p>
                  Publish a SmartTap card to start
                  comparing performance.
                </p>
              </div>
            )}
          </div>
        </article>

        <article className="analytics-page__activity-card dashboard-surface">
          <header>
            <div>
              <span>
                <Activity
                  size={16}
                  aria-hidden="true"
                />
                Recent activity
              </span>

              <h2>
                Latest engagement
              </h2>
            </div>

            <div className="analytics-page__activity-search">
              <Search
                size={17}
                aria-hidden="true"
              />

              <input
                type="search"
                placeholder="Search activity..."
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(
                    event.target.value,
                  )
                }
              />
            </div>
          </header>

          <div className="analytics-page__activity-list">
            {recentActivity.length > 0 ? (
              recentActivity.map(
                (event) => (
                  <article
                    key={event.id}
                  >
                    <span>
                      <MousePointerClick
                        size={17}
                        aria-hidden="true"
                      />
                    </span>

                    <div>
                      <strong>
                        {getEventLabel(
                          event.type,
                        )}
                      </strong>

                      <p>
                        {event.cardName ||
                          "SmartTap card"}{" "}
                        · {event.source} ·{" "}
                        {event.device}
                      </p>

                      <small>
                        {formatDateTime(
                          event.createdAt,
                        )}
                      </small>
                    </div>
                  </article>
                ),
              )
            ) : (
              <div className="analytics-page__small-empty">
                <Activity
                  size={28}
                  aria-hidden="true"
                />

                <strong>
                  No recent activity
                </strong>

                <p>
                  Real engagement events will
                  appear here automatically.
                </p>
              </div>
            )}
          </div>
        </article>
      </section>

      <section className="analytics-page__footer-insight dashboard-surface">
        <span>
          <TrendingUp
            size={24}
            aria-hidden="true"
          />
        </span>

        <div>
          <small>
            Growth insight
          </small>

          <h2>
            {customers.length > 0
              ? `${customers.length} customer relationships are currently stored in SmartTap.`
              : "Convert qualified leads into customers to unlock deeper revenue analytics."}
          </h2>
        </div>
      </section>
    </div>
  );
}