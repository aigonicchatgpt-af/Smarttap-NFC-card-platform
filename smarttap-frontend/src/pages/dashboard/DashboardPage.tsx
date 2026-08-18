import {
  Activity,
  ArrowRight,
  BarChart3,
  BellRing,
  Bot,
  CheckCircle2,
  ChevronRight,
  ContactRound,
  CreditCard,
  Eye,
  Lightbulb,
  MousePointerClick,
  Plus,
  QrCode,
  Sparkles,
  TrendingUp,
  UserPlus,
  UsersRound,
  WandSparkles,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { Button } from "../../components/ui/Button";
import { ROUTES } from "../../constants/routes";

import {
  getDashboard,
  type DashboardActivity,
  type DashboardData,
  type DashboardTopCard,
} from "../../services/api/dashboardApi";

import "./DashboardPage.css";


type MetricCard = {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  helper: string;
  icon: typeof Eye;
  visualClass: string;
};


type ActivityItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: typeof Activity;
  visualClass: string;
};


type PerformanceCard = {
  id: number;
  name: string;
  type: string;
  views: string;
  taps: string;
  conversion: string;
  initials: string;
};


type QuickAction = {
  id: string;
  title: string;
  description: string;
  path: string;
  icon: typeof Plus;
  visualClass: string;
};


const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "create-card",
    title: "Create smart card",
    description:
      "Launch a new digital identity for your team.",
    path: ROUTES.CREATE_CARD,
    icon: CreditCard,
    visualClass:
      "dashboard-quick-action--purple",
  },
  {
    id: "capture-lead",
    title: "Add a new lead",
    description:
      "Create and qualify a new business opportunity.",
    path: ROUTES.LEADS,
    icon: UserPlus,
    visualClass:
      "dashboard-quick-action--blue",
  },
  {
    id: "create-qr",
    title: "Generate QR code",
    description:
      "Build a dynamic QR experience for your campaign.",
    path: ROUTES.QR,
    icon: QrCode,
    visualClass:
      "dashboard-quick-action--green",
  },
];


function useAnimatedNumber(
  targetValue: number,
  duration = 700,
) {
  const [
    displayValue,
    setDisplayValue,
  ] = useState(0);

  useEffect(() => {
    let animationFrame = 0;
    let startTime: number | null = null;

    const animate = (
      currentTime: number,
    ) => {
      if (startTime === null) {
        startTime = currentTime;
      }

      const progress = Math.min(
        (currentTime - startTime) /
          duration,
        1,
      );

      const eased =
        1 - Math.pow(1 - progress, 3);

      setDisplayValue(
        targetValue * eased,
      );

      if (progress < 1) {
        animationFrame =
          window.requestAnimationFrame(
            animate,
          );
      }
    };

    animationFrame =
      window.requestAnimationFrame(
        animate,
      );

    return () => {
      window.cancelAnimationFrame(
        animationFrame,
      );
    };
  }, [
    duration,
    targetValue,
  ]);

  return displayValue;
}


function AnimatedMetricValue({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const animatedValue =
    useAnimatedNumber(value);

  const formattedValue =
    Number.isInteger(value)
      ? Math.round(
          animatedValue,
        ).toLocaleString("en-IN")
      : animatedValue.toFixed(1);

  return (
    <strong>
      {formattedValue}
      {suffix}
    </strong>
  );
}


function getGreeting(): string {
  const currentHour =
    new Date().getHours();

  if (currentHour < 12) {
    return "Good morning";
  }

  if (currentHour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}


function formatRelativeTime(
  value?: string | null,
): string {
  if (!value) {
    return "Recently";
  }

  const created = new Date(value);

  if (
    Number.isNaN(
      created.getTime(),
    )
  ) {
    return "Recently";
  }

  const diffMinutes =
    Math.max(
      0,
      Math.floor(
        (
          Date.now() -
          created.getTime()
        ) /
          60000,
      ),
    );

  if (diffMinutes < 1) {
    return "Just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours =
    Math.floor(
      diffMinutes / 60,
    );

  if (diffHours < 24) {
    return `${diffHours} hr${
      diffHours === 1
        ? ""
        : "s"
    } ago`;
  }

  const diffDays =
    Math.floor(
      diffHours / 24,
    );

  return `${diffDays} day${
    diffDays === 1
      ? ""
      : "s"
  } ago`;
}


function mapActivity(
  activity: DashboardActivity,
): ActivityItem {
  const type =
    activity.type
      .trim()
      .toLowerCase();

  if (type === "lead") {
    return {
      id: activity.id,
      title: activity.title,
      description:
        activity.description,
      time:
        formatRelativeTime(
          activity.created_at,
        ),
      icon: UserPlus,
      visualClass:
        "dashboard-activity--purple",
    };
  }

  if (
    type === "appointment"
  ) {
    return {
      id: activity.id,
      title: activity.title,
      description:
        activity.description,
      time:
        formatRelativeTime(
          activity.created_at,
        ),
      icon: CheckCircle2,
      visualClass:
        "dashboard-activity--green",
    };
  }

  return {
    id: activity.id,
    title: activity.title,
    description:
      activity.description,
    time:
      formatRelativeTime(
        activity.created_at,
      ),
    icon: Activity,
    visualClass:
      "dashboard-activity--blue",
  };
}


function mapTopCard(
  card: DashboardTopCard,
): PerformanceCard {
  return {
    id: card.id,
    name: card.name,
    type:
      card.type ||
      "SmartTap Card",
    views:
      card.views.toLocaleString(
        "en-IN",
      ),
    taps:
      card.taps.toLocaleString(
        "en-IN",
      ),
    conversion:
      `${card.conversion.toFixed(1)}%`,
    initials:
      card.initials || "?",
  };
}


export function DashboardPage() {
  const navigate =
    useNavigate();

  const [
    analyticsRange,
    setAnalyticsRange,
  ] = useState(
    "This week",
  );

  const [
    isAiInsightExpanded,
    setIsAiInsightExpanded,
  ] = useState(false);

  const [
    dashboardData,
    setDashboardData,
  ] =
    useState<DashboardData | null>(
      null,
    );

  const [
    isDashboardLoading,
    setIsDashboardLoading,
  ] = useState(true);

  const [
    dashboardError,
    setDashboardError,
  ] =
    useState<string | null>(
      null,
    );

  const greeting =
    useMemo(
      () => getGreeting(),
      [],
    );


  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setDashboardError(null);

        const data =
          await getDashboard();

        if (isMounted) {
          setDashboardData(data);
        }
      } catch (error) {
        console.error(
          "Unable to load dashboard:",
          error,
        );

        if (isMounted) {
          setDashboardData(null);

          setDashboardError(
            error instanceof Error
              ? error.message
              : "Unable to load SmartTap dashboard.",
          );
        }
      } finally {
        if (isMounted) {
          setIsDashboardLoading(
            false,
          );
        }
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);


  const currentUser =
    dashboardData?.user ??
    null;


  const firstName =
    currentUser?.full_name
      ?.trim()
      .split(/\s+/)[0] ||
    "User";


  const metrics:
    MetricCard[] =
    useMemo(
      () => {
        const values =
          dashboardData?.metrics;

        return [
          {
            id: "views",
            label:
              "Total profile views",
            value:
              values
                ?.total_profile_views ??
              0,
            helper:
              "Real profile-view total",
            icon: Eye,
            visualClass:
              "dashboard-metric--purple",
          },
          {
            id: "leads",
            label:
              "Qualified leads",
            value:
              values
                ?.qualified_leads ??
              0,
            helper:
              `${values?.total_leads ?? 0} total leads`,
            icon: ContactRound,
            visualClass:
              "dashboard-metric--blue",
          },
          {
            id: "customers",
            label:
              "Active customers",
            value:
              values
                ?.active_customers ??
              0,
            helper:
              "Active database customers",
            icon: UsersRound,
            visualClass:
              "dashboard-metric--green",
          },
          {
            id: "conversion",
            label:
              "Lead conversion",
            value:
              values
                ?.lead_conversion ??
              0,
            suffix: "%",
            helper:
              "Calculated from real CRM data",
            icon: TrendingUp,
            visualClass:
              "dashboard-metric--orange",
          },
        ];
      },
      [dashboardData],
    );
    const weeklyAnalytics =
    dashboardData
    ?.weekly_analytics ??
    [];


  const totalWeeklyViews =
    useMemo(
      () =>
        weeklyAnalytics.reduce(
          (
            total,
            item,
          ) =>
            total +
            item.views,
          0,
        ),
      [weeklyAnalytics],
    );


  const totalWeeklyLeads =
    useMemo(
      () =>
        weeklyAnalytics.reduce(
          (
            total,
            item,
          ) =>
            total +
            item.leads,
          0,
        ),
      [weeklyAnalytics],
    );


  const chartMaximum =
    useMemo(
      () => {
        const values =
          weeklyAnalytics.flatMap(
            (item) => [
              item.views,
              item.leads,
            ],
          );

        return Math.max(
          1,
          ...values,
        );
      },
      [weeklyAnalytics],
    );


  const recentActivities =
    useMemo(
      () =>
        (
          dashboardData
            ?.recent_activity ??
          []
        ).map(
          mapActivity,
        ),
      [dashboardData],
    );


  const topPerformingCards =
    useMemo(
      () =>
        (
          dashboardData
            ?.top_cards ??
          []
        ).map(
          mapTopCard,
        ),
      [dashboardData],
    );


  return (
    <div className="dashboard-page dashboard-home">

      <header className="dashboard-page__header">

        <div className="dashboard-page__heading">

          <span className="dashboard-page__eyebrow">
            <Sparkles
              size={14}
              aria-hidden="true"
            />

            AiGONIC intelligent workspace
          </span>


          <h1 className="dashboard-page__title">
            {greeting},{" "}
            {isDashboardLoading
              ? "..."
              : firstName}
            !
          </h1>


          {!isDashboardLoading &&
            currentUser && (
              <div className="dashboard-user-identity">

                <span className="dashboard-user-identity__id">
                  User ID:{" "}
                  {currentUser.id}
                </span>

                <span className="dashboard-user-identity__email">
                  {
                    currentUser.email
                  }
                </span>

                {currentUser.role && (
                  <span className="dashboard-user-identity__role">
                    {
                      currentUser.role
                    }
                  </span>
                )}

              </div>
            )}


          {dashboardError && (
            <p className="dashboard-user-error">
              {dashboardError}
            </p>
          )}


          <p className="dashboard-page__description">
            This dashboard shows only
            real data from your logged-in
            SmartTap workspace.
          </p>

        </div>


        <div className="dashboard-page__actions">

          <Button
            type="button"
            size="md"
            variant="secondary"
            leftIcon={
              <BellRing
                size={18}
                aria-hidden="true"
              />
            }
            onClick={() => {
              navigate(
                ROUTES.NOTIFICATIONS,
              );
            }}
          >
            View updates
          </Button>


          <Button
            type="button"
            size="md"
            leftIcon={
              <Plus
                size={18}
                aria-hidden="true"
              />
            }
            onClick={() => {
              navigate(
                ROUTES.CREATE_CARD,
              );
            }}
          >
            Create smart card
          </Button>

        </div>

      </header>


      <section className="dashboard-metrics-grid">

        {metrics.map(
          (metric) => {
            const Icon =
              metric.icon;

            return (
              <article
                key={metric.id}
                className={`dashboard-metric dashboard-surface dashboard-surface--interactive ${metric.visualClass}`}
              >

                <div className="dashboard-metric__top">

                  <div className="dashboard-metric__icon">
                    <Icon
                      size={22}
                      aria-hidden="true"
                    />
                  </div>

                  <span className="dashboard-metric__status">
                    Live
                  </span>

                </div>


                <div className="dashboard-metric__content">

                  <span>
                    {metric.label}
                  </span>

                  <AnimatedMetricValue
                    value={
                      metric.value
                    }
                    suffix={
                      metric.suffix
                    }
                  />

                </div>


                <div className="dashboard-metric__footer">

                  <span className="dashboard-metric__change dashboard-metric__change--positive">
                    <Activity
                      size={14}
                    />
                    Real
                  </span>

                  <span>
                    {metric.helper}
                  </span>

                </div>

                <div className="dashboard-metric__decoration" />

              </article>
            );
          },
        )}

      </section>


      <section className="dashboard-main-grid">

        <article className="dashboard-analytics dashboard-surface">

          <header className="dashboard-section-header">

            <div>

              <span className="dashboard-section-header__eyebrow">
                <BarChart3
                  size={15}
                />
                Performance intelligence
              </span>

              <h2>
                Engagement overview
              </h2>

              <p>
                Real weekly profile views
                and lead activity from your
                SmartTap workspace.
              </p>

            </div>


            <select
              value={
                analyticsRange
              }
              onChange={(
                event,
              ) => {
                setAnalyticsRange(
                  event.target.value,
                );
              }}
            >
              <option>
                This week
              </option>
              <option>
                Last 30 days
              </option>
              <option>
                Last 90 days
              </option>
              <option>
                This year
              </option>
            </select>

          </header>


          <div className="dashboard-analytics__summary">

            <div>
              <span>
                Total views
              </span>

              <strong>
                {
                  totalWeeklyViews
                    .toLocaleString(
                      "en-IN",
                    )
                }
              </strong>

              <small>
                <Activity
                  size={13}
                />
                Real weekly total
              </small>
            </div>


            <div>
              <span>
                Qualified leads
              </span>

              <strong>
                {
                  totalWeeklyLeads
                    .toLocaleString(
                      "en-IN",
                    )
                }
              </strong>

              <small>
                <Activity
                  size={13}
                />
                Real weekly total
              </small>
            </div>


            <div className="dashboard-analytics__legend">

              <span>
                <i className="dashboard-analytics__legend-dot dashboard-analytics__legend-dot--views" />
                Profile views
              </span>

              <span>
                <i className="dashboard-analytics__legend-dot dashboard-analytics__legend-dot--leads" />
                Leads
              </span>

            </div>

          </div>


          <div className="dashboard-chart">

            <div className="dashboard-chart__grid-lines">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>


            <div className="dashboard-chart__columns">

              {weeklyAnalytics.map(
                (item) => (
                  <div
                    key={
                      item.day
                    }
                    className="dashboard-chart__column"
                  >

                    <div className="dashboard-chart__bars">

                      <span
                        className="dashboard-chart__bar dashboard-chart__bar--views"
                        style={{
                          height:
                            `${Math.max(
                              item.views >
                                0
                                ? 8
                                : 0,
                              (
                                item.views /
                                chartMaximum
                              ) *
                                100,
                            )}%`,
                        }}
                      />

                      <span
                        className="dashboard-chart__bar dashboard-chart__bar--leads"
                        style={{
                          height:
                            `${Math.max(
                              item.leads >
                                0
                                ? 8
                                : 0,
                              (
                                item.leads /
                                chartMaximum
                              ) *
                                100,
                            )}%`,
                        }}
                      />

                    </div>

                    <span className="dashboard-chart__label">
                      {item.day}
                    </span>

                  </div>
                ),
              )}

            </div>

          </div>

        </article>


        <article className="dashboard-ai-insight dashboard-surface">

          <div className="dashboard-ai-insight__glow" />


          <header className="dashboard-ai-insight__header">

            <div className="dashboard-ai-insight__icon">
              <Bot size={25} />
            </div>

            <div>
              <span>
                AiGONIC intelligence
              </span>

              <strong>
                Smart growth insight
              </strong>
            </div>

            <span className="dashboard-ai-insight__live">
              Live data
            </span>

          </header>


          <div className="dashboard-ai-insight__content">

            <div className="dashboard-ai-insight__highlight">

              <WandSparkles
                size={21}
              />

              <span>
                {dashboardData
                  ?.metrics
                  .total_cards
                  ? "Your SmartTap workspace is connected to real activity data."
                  : "Create your first SmartTap card to begin collecting real activity data."}
              </span>

            </div>


            {isAiInsightExpanded && (
              <div className="dashboard-ai-insight__details">

                <div>
                  <CheckCircle2
                    size={16}
                  />
                  {
                    dashboardData
                      ?.metrics
                      .total_cards ??
                    0
                  }{" "}
                  real cards
                </div>

                <div>
                  <CheckCircle2
                    size={16}
                  />
                  {
                    dashboardData
                      ?.metrics
                      .total_leads ??
                    0
                  }{" "}
                  real leads
                </div>

                <div>
                  <CheckCircle2
                    size={16}
                  />
                  {
                    dashboardData
                      ?.metrics
                      .active_customers ??
                    0
                  }{" "}
                  active customers
                </div>

              </div>
            )}

          </div>


          <button
            type="button"
            className="dashboard-ai-insight__action"
            onClick={() => {
              setIsAiInsightExpanded(
                (
                  currentValue,
                ) =>
                  !currentValue,
              );
            }}
          >
            {isAiInsightExpanded
              ? "Hide workspace summary"
              : "View workspace summary"}

            <ArrowRight
              size={16}
            />
          </button>


          <Link
            to={
              ROUTES.AI_ASSISTANT
            }
            className="dashboard-ai-insight__assistant-link"
          >
            Open AI business copilot

            <ChevronRight
              size={16}
            />
          </Link>

        </article>

      </section>


      <section className="dashboard-secondary-grid">

        <article className="dashboard-activity dashboard-surface">

          <header className="dashboard-section-header dashboard-section-header--compact">

            <div>

              <span className="dashboard-section-header__eyebrow">
                <Activity
                  size={15}
                />
                Live workspace
              </span>

              <h2>
                Recent activity
              </h2>

            </div>

          </header>


          <div className="dashboard-activity__list">

            {recentActivities.length === 0 && (
              <div className="dashboard-chart-empty">
                <Activity
                  size={24}
                />

                <strong>
                  No activity yet
                </strong>

                <span>
                  Real SmartTap activity
                  will appear here.
                </span>
              </div>
            )}


            {recentActivities.map(
              (activity) => {
                const Icon =
                  activity.icon;

                return (
                  <article
                    key={
                      activity.id
                    }
                    className="dashboard-activity__item"
                  >

                    <div
                      className={`dashboard-activity__icon ${activity.visualClass}`}
                    >
                      <Icon
                        size={18}
                      />
                    </div>


                    <div className="dashboard-activity__content">

                      <strong>
                        {
                          activity.title
                        }
                      </strong>

                      <p>
                        {
                          activity.description
                        }
                      </p>

                      <time>
                        {
                          activity.time
                        }
                      </time>

                    </div>


                    <button
                      type="button"
                    >
                      <ChevronRight
                        size={17}
                      />
                    </button>

                  </article>
                );
              },
            )}

          </div>

        </article>


        <article className="dashboard-performance dashboard-surface">

          <header className="dashboard-section-header dashboard-section-header--compact">

            <div>

              <span className="dashboard-section-header__eyebrow">
                <TrendingUp
                  size={15}
                />
                Top performers
              </span>

              <h2>
                Best-performing cards
              </h2>

            </div>

          </header>


          {topPerformingCards.length === 0 ? (
            <div className="dashboard-chart-empty">
              <CreditCard
                size={24}
              />

              <strong>
                No cards yet
              </strong>

              <span>
                Create a SmartTap card
                to see real performance.
              </span>
            </div>
          ) : (
            <div className="dashboard-performance__table">

              <div className="dashboard-performance__table-header">
                <span>
                  Profile
                </span>

                <span>
                  Views
                </span>

                <span>
                  Taps
                </span>

                <span>
                  CTR
                </span>
              </div>


              {topPerformingCards.map(
                (
                  performanceCard,
                  index,
                ) => (
                  <article
                    key={
                      performanceCard.id
                    }
                    className="dashboard-performance__row"
                  >

                    <div className="dashboard-performance__profile">

                      <span className="dashboard-performance__rank">
                        {String(
                          index + 1,
                        ).padStart(
                          2,
                          "0",
                        )}
                      </span>

                      <span className="dashboard-performance__avatar">
                        {
                          performanceCard.initials
                        }
                      </span>

                      <span>
                        <strong>
                          {
                            performanceCard.name
                          }
                        </strong>

                        <small>
                          {
                            performanceCard.type
                          }
                        </small>
                      </span>

                    </div>


                    <strong>
                      {
                        performanceCard.views
                      }
                    </strong>

                    <strong>
                      {
                        performanceCard.taps
                      }
                    </strong>

                    <span className="dashboard-performance__conversion">
                      {
                        performanceCard.conversion
                      }
                    </span>

                  </article>
                ),
              )}

            </div>
          )}

        </article>

      </section>


      <section className="dashboard-bottom-grid">

        <article className="dashboard-quick-actions dashboard-surface">

          <header className="dashboard-section-header dashboard-section-header--compact">

            <div>

              <span className="dashboard-section-header__eyebrow">
                <MousePointerClick
                  size={15}
                />
                Work faster
              </span>

              <h2>
                Quick actions
              </h2>

            </div>

          </header>


          <div className="dashboard-quick-actions__grid">

            {QUICK_ACTIONS.map(
              (action) => {
                const Icon =
                  action.icon;

                return (
                  <Link
                    key={
                      action.id
                    }
                    to={
                      action.path
                    }
                    className={`dashboard-quick-action ${action.visualClass}`}
                  >

                    <span className="dashboard-quick-action__icon">
                      <Icon
                        size={21}
                      />
                    </span>

                    <span className="dashboard-quick-action__content">

                      <strong>
                        {
                          action.title
                        }
                      </strong>

                      <small>
                        {
                          action.description
                        }
                      </small>

                    </span>

                    <ChevronRight
                      size={18}
                    />

                  </Link>
                );
              },
            )}

          </div>

        </article>


        <article className="dashboard-goal dashboard-surface">

          <div className="dashboard-goal__icon">
            <Lightbulb
              size={24}
            />
          </div>


          <div className="dashboard-goal__content">

            <span>
              Real workspace status
            </span>

            <strong>
              Your SmartTap data is connected
            </strong>

            <p>
              This panel uses only your
              actual cards, leads and
              customers.
            </p>

            <div className="dashboard-goal__footer">

              <span>
                {
                  dashboardData
                    ?.metrics
                    .total_cards ??
                  0
                }{" "}
                cards •{" "}
                {
                  dashboardData
                    ?.metrics
                    .total_leads ??
                  0
                }{" "}
                leads
              </span>

              <strong>
                {
                  dashboardData
                    ?.metrics
                    .active_customers ??
                  0
                }{" "}
                customers
              </strong>

            </div>

          </div>

        </article>

      </section>


      <button
        type="button"
        className="dashboard-floating-ai"
        onClick={() => {
          navigate(
            ROUTES.AI_ASSISTANT,
          );
        }}
      >

        <span className="dashboard-floating-ai__pulse" />

        <span className="dashboard-floating-ai__icon">
          <Bot size={25} />
        </span>

        <span className="dashboard-floating-ai__content">
          <strong>
            Ask AiGONIC
          </strong>

          <small>
            AI business copilot
          </small>
        </span>

        <ChevronRight
          size={18}
        />

      </button>

    </div>
  );
}
