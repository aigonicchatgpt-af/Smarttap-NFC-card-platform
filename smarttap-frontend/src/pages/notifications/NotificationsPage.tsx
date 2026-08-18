import {
  Bell,
  BellRing,
  CalendarClock,
  Check,
  CheckCheck,
  ChevronRight,
  CircleDollarSign,
  Download,
  ExternalLink,
  Filter,
  Mail,
  Pin,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  UserRoundPlus,
  WandSparkles,
  X,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { SmartSelect } from "../../components/ui/SmartSelect";

import {
  deleteNotification,
  getNotifications,
  markNotificationAsRead,
  type BackendNotification,
} from "../../services/api/notificationApi";

import "./NotificationsPage.css";

/* =========================================================
   TYPES
========================================================= */

type FilterValue =
  | "all"
  | "unread"
  | "lead"
  | "customer"
  | "aigo"
  | "meeting"
  | "billing"
  | "security"
  | "card"
  | "info";

type SortValue =
  | "newest"
  | "oldest";

/* =========================================================
   FILTER OPTIONS
========================================================= */

const FILTER_OPTIONS = [
  {
    value: "all",
    label: "All notifications",
    description: "View every update",
  },
  {
    value: "unread",
    label: "Unread",
    description: "Needs your attention",
  },
  {
    value: "lead",
    label: "Leads",
    description: "Lead activity",
  },
  {
    value: "customer",
    label: "Customers",
    description: "Customer updates",
  },
  {
    value: "aigo",
    label: "AiGO",
    description: "AI recommendations",
  },
  {
    value: "meeting",
    label: "Meetings",
    description: "Meeting reminders",
  },
  {
    value: "billing",
    label: "Billing",
    description: "Billing updates",
  },
  {
    value: "security",
    label: "Security",
    description: "Security alerts",
  },
  {
    value: "card",
    label: "Smart cards",
    description: "Card activity",
  },
  {
    value: "info",
    label: "General",
    description: "General notifications",
  },
];

const SORT_OPTIONS = [
  {
    value: "newest",
    label: "Newest first",
  },
  {
    value: "oldest",
    label: "Oldest first",
  },
];

/* =========================================================
   HELPERS
========================================================= */

function normalizeType(type?: string): string {
  return (type || "Info")
    .trim()
    .toLowerCase();
}

function relativeTime(value: string): string {
  const created =
    new Date(value).getTime();

  const now = Date.now();

  const difference =
    Math.max(0, now - created);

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
    Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hr${
      hours === 1 ? "" : "s"
    } ago`;
  }

  const days =
    Math.floor(hours / 24);

  if (days < 30) {
    return `${days} day${
      days === 1 ? "" : "s"
    } ago`;
  }

  return new Date(
    value,
  ).toLocaleDateString();
}

/* =========================================================
   TYPE LABEL
========================================================= */

function notificationLabel(
  type?: string,
): string {
  const value =
    normalizeType(type);

  switch (value) {
    case "lead":
      return "Leads";

    case "customer":
      return "Customers";

    case "aigo":
      return "AiGO";

    case "meeting":
      return "Meetings";

    case "billing":
      return "Billing";

    case "security":
      return "Security";

    case "card":
      return "Smart Card";

    default:
      return "Update";
  }
}

/* =========================================================
   ICON
========================================================= */

function notificationIcon(
  type?: string,
) {
  const value =
    normalizeType(type);

  switch (value) {
    case "lead":
      return UserRoundPlus;

    case "customer":
      return UserCheck;

    case "aigo":
      return WandSparkles;

    case "meeting":
      return CalendarClock;

    case "billing":
      return CircleDollarSign;

    case "security":
      return ShieldAlert;

    case "card":
      return Star;

    default:
      return BellRing;
  }
}

/* =========================================================
   ACTION LABEL
========================================================= */

function getActionLabel(
  type?: string,
): string {
  const value =
    normalizeType(type);

  switch (value) {
    case "lead":
      return "Open leads";

    case "customer":
      return "View customers";

    case "aigo":
      return "Open AiGO";

    case "meeting":
      return "View meetings";

    case "billing":
      return "View settings";

    case "security":
      return "Review security";

    case "card":
      return "View cards";

    default:
      return "Open dashboard";
  }
}

/* =========================================================
   ACTION PATH
========================================================= */

function getActionPath(
  type?: string,
): string {
  const value =
    normalizeType(type);

  switch (value) {
    case "lead":
      return "/leads";

    case "customer":
      return "/customers";

    case "aigo":
      return "/ai-assistant";

    case "meeting":
      return "/settings";

    case "billing":
      return "/settings";

    case "security":
      return "/settings";

    case "card":
      return "/cards";

    default:
      return "/dashboard";
  }
}

/* =========================================================
   CSV EXPORT
========================================================= */

function exportCsv(
  notifications: BackendNotification[],
) {
  const rows = [
    [
      "ID",
      "Title",
      "Message",
      "Type",
      "Read",
      "Created",
    ],

    ...notifications.map(
      (item) => [
        item.id,
        item.title,
        item.message,
        item.type,
        item.is_read
          ? "Yes"
          : "No",
        item.created_at,
      ],
    ),
  ];

  const csv =
    rows
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(
                value,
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
    "smarttap-notifications.csv";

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

export function NotificationsPage() {
  const navigate =
    useNavigate();

  const [
    notifications,
    setNotifications,
  ] = useState<
    BackendNotification[]
  >([]);

  const [
    selectedIds,
    setSelectedIds,
  ] = useState<number[]>([]);

  const [
    query,
    setQuery,
  ] = useState("");

  const [
    filter,
    setFilter,
  ] =
    useState<FilterValue>(
      "all",
    );

  const [
    sort,
    setSort,
  ] =
    useState<SortValue>(
      "newest",
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    deletingId,
    setDeletingId,
  ] = useState<
    number | null
  >(null);

  /* =======================================================
     LOAD BACKEND NOTIFICATIONS
  ======================================================= */

  const loadNotifications =
    useCallback(
      async (
        showSuccess = false,
      ) => {
        try {
          const data =
            await getNotifications();

          setNotifications(
            data,
          );

          if (showSuccess) {
            toast.success(
              "Notifications refreshed.",
            );
          }
        } catch (error) {
          console.error(
            "Notification load error:",
            error,
          );

          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load notifications.",
          );
        }
      },
      [],
    );

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    const run =
      async () => {
        setLoading(true);

        await loadNotifications();

        setLoading(false);
      };

    void run();
  }, [loadNotifications]);

  /* =======================================================
     SUMMARY
  ======================================================= */

  const summary =
    useMemo(() => {
      const unread =
        notifications.filter(
          (item) =>
            !item.is_read,
        ).length;

      const leads =
        notifications.filter(
          (item) =>
            normalizeType(
              item.type,
            ) === "lead",
        ).length;

      const customers =
        notifications.filter(
          (item) =>
            normalizeType(
              item.type,
            ) ===
            "customer",
        ).length;

      const aigo =
        notifications.filter(
          (item) =>
            normalizeType(
              item.type,
            ) === "aigo",
        ).length;

      const meetings =
        notifications.filter(
          (item) =>
            normalizeType(
              item.type,
            ) ===
            "meeting",
        ).length;

      return {
        total:
          notifications.length,
        unread,
        leads,
        customers,
        aigo,
        meetings,
      };
    }, [notifications]);

  /* =======================================================
     FILTER + SEARCH + SORT
  ======================================================= */

  const visibleItems =
    useMemo(() => {
      const normalizedQuery =
        query
          .trim()
          .toLowerCase();

      const result =
        notifications.filter(
          (item) => {
            const type =
              normalizeType(
                item.type,
              );

            const matchesFilter =
              filter === "all" ||
              (filter ===
              "unread"
                ? !item.is_read
                : type ===
                  filter);

            const searchText =
              `${item.title} ${item.message} ${item.type}`
                .toLowerCase();

            const matchesSearch =
              !normalizedQuery ||
              searchText.includes(
                normalizedQuery,
              );

            return (
              matchesFilter &&
              matchesSearch
            );
          },
        );

      return result.sort(
        (a, b) => {
          const first =
            new Date(
              a.created_at,
            ).getTime();

          const second =
            new Date(
              b.created_at,
            ).getTime();

          if (
            sort === "oldest"
          ) {
            return (
              first -
              second
            );
          }

          return (
            second -
            first
          );
        },
      );
    }, [
      notifications,
      query,
      filter,
      sort,
    ]);

  /* =======================================================
     MARK READ
  ======================================================= */

  const handleMarkRead =
    async (
      notification:
        BackendNotification,
    ) => {
      if (
        notification.is_read
      ) {
        return;
      }

      try {
        const updated =
          await markNotificationAsRead(
            notification.id,
          );

        setNotifications(
          (current) =>
            current.map(
              (item) =>
                item.id ===
                updated.id
                  ? updated
                  : item,
            ),
        );

        toast.success(
          "Notification marked as read.",
        );
      } catch (error) {
        console.error(
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to update notification.",
        );
      }
    };

  /* =======================================================
     OPEN NOTIFICATION
  ======================================================= */

  const openNotification =
    async (
      notification:
        BackendNotification,
    ) => {
      if (
        !notification.is_read
      ) {
        try {
          const updated =
            await markNotificationAsRead(
              notification.id,
            );

          setNotifications(
            (current) =>
              current.map(
                (item) =>
                  item.id ===
                  updated.id
                    ? updated
                    : item,
              ),
          );
        } catch (error) {
          console.error(
            error,
          );
        }
      }

      navigate(
        getActionPath(
          notification.type,
        ),
      );
    };

  /* =======================================================
     DELETE
  ======================================================= */

  const handleDelete =
    async (
      notification:
        BackendNotification,
    ) => {
      const confirmed =
        window.confirm(
          `Delete "${notification.title}"?`,
        );

      if (!confirmed) {
        return;
      }

      try {
        setDeletingId(
          notification.id,
        );

        await deleteNotification(
          notification.id,
        );

        setNotifications(
          (current) =>
            current.filter(
              (item) =>
                item.id !==
                notification.id,
            ),
        );

        setSelectedIds(
          (current) =>
            current.filter(
              (id) =>
                id !==
                notification.id,
            ),
        );

        toast.success(
          "Notification deleted.",
        );
      } catch (error) {
        console.error(
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to delete notification.",
        );
      } finally {
        setDeletingId(
          null,
        );
      }
    };

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh =
    async () => {
      try {
        setRefreshing(
          true,
        );

        await loadNotifications(
          true,
        );
      } finally {
        setRefreshing(
          false,
        );
      }
    };

  /* =======================================================
     MARK ALL READ
  ======================================================= */

  const markAllRead =
    async () => {
      const unread =
        notifications.filter(
          (item) =>
            !item.is_read,
        );

      if (
        unread.length === 0
      ) {
        toast(
          "No unread notifications.",
        );

        return;
      }

      try {
        const results =
          await Promise.all(
            unread.map(
              (item) =>
                markNotificationAsRead(
                  item.id,
                ),
            ),
          );

        const map =
          new Map(
            results.map(
              (item) => [
                item.id,
                item,
              ],
            ),
          );

        setNotifications(
          (current) =>
            current.map(
              (item) =>
                map.get(
                  item.id,
                ) || item,
            ),
        );

        toast.success(
          "All notifications marked as read.",
        );
      } catch (error) {
        console.error(
          error,
        );

        toast.error(
          "Unable to mark all notifications as read.",
        );
      }
    };

  /* =======================================================
     SELECT
  ======================================================= */

  const toggleSelected =
    (id: number) => {
      setSelectedIds(
        (current) =>
          current.includes(
            id,
          )
            ? current.filter(
                (value) =>
                  value !== id,
              )
            : [
                ...current,
                id,
              ],
      );
    };

  const allSelected =
    visibleItems.length >
      0 &&
    visibleItems.every(
      (item) =>
        selectedIds.includes(
          item.id,
        ),
    );

  const selectAll =
    () => {
      if (allSelected) {
        const visibleIds =
          new Set(
            visibleItems.map(
              (item) =>
                item.id,
            ),
          );

        setSelectedIds(
          (current) =>
            current.filter(
              (id) =>
                !visibleIds.has(
                  id,
                ),
            ),
        );

        return;
      }

      setSelectedIds(
        (current) =>
          Array.from(
            new Set([
              ...current,
              ...visibleItems.map(
                (item) =>
                  item.id,
              ),
            ]),
          ),
      );
    };

  /* =======================================================
     BULK MARK READ
  ======================================================= */

  const markSelectedRead =
    async () => {
      const selected =
        notifications.filter(
          (item) =>
            selectedIds.includes(
              item.id,
            ) &&
            !item.is_read,
        );

      if (
        selected.length === 0
      ) {
        toast(
          "Selected notifications are already read.",
        );

        return;
      }

      try {
        const results =
          await Promise.all(
            selected.map(
              (item) =>
                markNotificationAsRead(
                  item.id,
                ),
            ),
          );

        const map =
          new Map(
            results.map(
              (item) => [
                item.id,
                item,
              ],
            ),
          );

        setNotifications(
          (current) =>
            current.map(
              (item) =>
                map.get(
                  item.id,
                ) || item,
            ),
        );

        toast.success(
          "Selected notifications marked read.",
        );
      } catch {
        toast.error(
          "Unable to update selected notifications.",
        );
      }
    };

  /* =======================================================
     BULK DELETE
  ======================================================= */

  const deleteSelected =
    async () => {
      if (
        selectedIds.length ===
        0
      ) {
        return;
      }

      const confirmed =
        window.confirm(
          `Delete ${selectedIds.length} selected notification${
            selectedIds.length ===
            1
              ? ""
              : "s"
          }?`,
        );

      if (!confirmed) {
        return;
      }

      try {
        await Promise.all(
          selectedIds.map(
            (id) =>
              deleteNotification(
                id,
              ),
          ),
        );

        const selected =
          new Set(
            selectedIds,
          );

        setNotifications(
          (current) =>
            current.filter(
              (item) =>
                !selected.has(
                  item.id,
                ),
            ),
        );

        setSelectedIds([]);

        toast.success(
          "Selected notifications deleted.",
        );
      } catch {
        toast.error(
          "Unable to delete selected notifications.",
        );
      }
    };

  /* =======================================================
     RECENT IMPORTANT
  ======================================================= */

  const recentImportant =
    notifications
      .filter(
        (item) =>
          !item.is_read,
      )
      .slice(0, 4);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="dashboard-page notifications-page">

      {/* ===================================================
          HERO
      =================================================== */}

      <header className="notifications-page__hero">
        <div>
          <span className="dashboard-page__eyebrow">
            <Sparkles size={15} />
            SmartTap intelligence
          </span>

          <h1>
            Notification Center
          </h1>

          <p>
            Stay connected with every lead,
            customer and SmartTap workspace
            update from one beautiful
            workspace.
          </p>

          <div className="notifications-page__hero-actions">
            <SmartButton
              type="button"
              size="md"
              variant="secondary"
              leftIcon={
                <CheckCheck
                  size={18}
                />
              }
              disabled={
                summary.unread ===
                0
              }
              onClick={() =>
                void markAllRead()
              }
            >
              Mark all read
            </SmartButton>

            <SmartButton
              type="button"
              size="md"
              variant="arrow"
              leftIcon={
                <RefreshCw
                  size={18}
                  className={
                    refreshing
                      ? "notifications-page__refresh-icon notifications-page__refresh-icon--active"
                      : "notifications-page__refresh-icon"
                  }
                />
              }
              disabled={
                refreshing
              }
              onClick={() =>
                void handleRefresh()
              }
            >
              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </SmartButton>
          </div>
        </div>

        <div className="notifications-page__bell-visual">
          <span className="notifications-page__bell-glow" />

          <div className="notifications-page__bell-core">
            <BellRing
              size={48}
            />

            <span>
              {summary.unread}
            </span>
          </div>
        </div>
      </header>

      {/* ===================================================
          SUMMARY
      =================================================== */}

      <section className="notifications-page__summary">

        <article className="notifications-page__summary-card notifications-page__summary-card--urgent">
          <span>
            <BellRing
              size={23}
            />
          </span>

          <div>
            <small>
              Unread
            </small>

            <strong>
              {summary.unread}
            </strong>

            <p>
              Need attention
            </p>
          </div>
        </article>

        <article className="notifications-page__summary-card notifications-page__summary-card--unread">
          <span>
            <UserRoundPlus
              size={23}
            />
          </span>

          <div>
            <small>
              Leads
            </small>

            <strong>
              {summary.leads}
            </strong>

            <p>
              Lead updates
            </p>
          </div>
        </article>

        <article className="notifications-page__summary-card notifications-page__summary-card--aigo">
          <span>
            <UserCheck
              size={23}
            />
          </span>

          <div>
            <small>
              Customers
            </small>

            <strong>
              {summary.customers}
            </strong>

            <p>
              Customer updates
            </p>
          </div>
        </article>

        <article className="notifications-page__summary-card notifications-page__summary-card--meeting">
          <span>
            <WandSparkles
              size={23}
            />
          </span>

          <div>
            <small>
              AiGO
            </small>

            <strong>
              {summary.aigo}
            </strong>

            <p>
              Smart insights
            </p>
          </div>
        </article>

        <article className="notifications-page__summary-card notifications-page__summary-card--total">
          <span>
            <Bell
              size={23}
            />
          </span>

          <div>
            <small>
              Total activity
            </small>

            <strong>
              {summary.total}
            </strong>

            <p>
              Backend updates
            </p>
          </div>
        </article>

      </section>

      {/* ===================================================
          AIGO BRIEF
      =================================================== */}

      <section className="notifications-page__brief">

        <span>
          <Sparkles
            size={19}
          />
        </span>

        <div>
          <small>
            AiGO daily brief
          </small>

          <h2>
            SmartTap activity
          </h2>

          <p>
            You have{" "}
            {summary.unread} unread
            notification
            {summary.unread ===
            1
              ? ""
              : "s"}{" "}
            from{" "}
            {summary.total} total
            workspace updates.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(
              "/ai-assistant",
            )
          }
        >
          Open AiGO

          <ChevronRight
            size={18}
          />
        </button>

      </section>

      {/* ===================================================
          TOOLBAR
      =================================================== */}

      <section className="notifications-page__toolbar dashboard-surface">

        <div className="notifications-page__search">

          <Search
            size={19}
          />

          <input
            type="search"
            placeholder="Search notifications..."
            value={query}
            onChange={(
              event,
            ) =>
              setQuery(
                event.target
                  .value,
              )
            }
          />

          {query && (
            <button
              type="button"
              onClick={() =>
                setQuery("")
              }
              aria-label="Clear notification search"
            >
              <X
                size={17}
              />
            </button>
          )}

        </div>

        <SmartSelect
          ariaLabel="Filter notifications"
          value={filter}
          leftIcon={
            <Filter
              size={18}
            />
          }
          options={
            FILTER_OPTIONS
          }
          onChange={(
            value,
          ) =>
            setFilter(
              value as FilterValue,
            )
          }
        />

        <SmartSelect
          ariaLabel="Sort notifications"
          value={sort}
          options={
            SORT_OPTIONS
          }
          onChange={(
            value,
          ) =>
            setSort(
              value as SortValue,
            )
          }
        />

        <button
          type="button"
          className="notifications-page__export"
          disabled={
            visibleItems.length ===
            0
          }
          onClick={() => {
            exportCsv(
              visibleItems,
            );

            toast.success(
              "Notifications exported.",
            );
          }}
        >
          <Download
            size={18}
          />

          Export
        </button>

      </section>

      {/* ===================================================
          MAIN LAYOUT
      =================================================== */}

      <section className="notifications-page__layout">

        <main className="notifications-page__feed">

          <header>
            <div>
              <span>
                <BellRing
                  size={17}
                />

                Live activity
              </span>

              <h2>
                Your notification timeline
              </h2>
            </div>

            <button
              type="button"
              className={
                allSelected
                  ? "notifications-page__select-all notifications-page__select-all--active"
                  : "notifications-page__select-all"
              }
              onClick={
                selectAll
              }
            >
              <span>
                <Check
                  size={14}
                />
              </span>

              Select all
            </button>

          </header>

          {/* LOADING */}

          {loading ? (
            <div className="notifications-page__empty">

              <RefreshCw
                size={30}
                className="notifications-page__refresh-icon notifications-page__refresh-icon--active"
              />

              <small>
                SmartTap
              </small>

              <h3>
                Loading notifications...
              </h3>

              <p>
                Fetching your latest
                workspace activity.
              </p>

            </div>
          ) : visibleItems.length ===
            0 ? (

            /* EMPTY */

            <div className="notifications-page__empty">

              <div className="notifications-page__sleeping-aigo">
                <span />
                <i />
                <i />
              </div>

              <small>
                You’re all caught up
              </small>

              <h3>
                No notifications found
              </h3>

              <p>
                New lead, customer and
                workspace notifications
                will appear here
                automatically.
              </p>

              <SmartButton
                type="button"
                size="md"
                variant="arrow"
                leftIcon={
                  <RefreshCw
                    size={18}
                  />
                }
                onClick={() =>
                  void handleRefresh()
                }
              >
                Refresh
              </SmartButton>

            </div>
          ) : (

            /* LIST */

            <div className="notifications-page__list">

              {visibleItems.map(
                (
                  notification,
                ) => {
                  const Icon =
                    notificationIcon(
                      notification.type,
                    );

                  const selected =
                    selectedIds.includes(
                      notification.id,
                    );

                  const type =
                    normalizeType(
                      notification.type,
                    );

                  return (
                    <article
                      key={
                        notification.id
                      }
                      className={[
                        "notification-card",

                        `notification-card--${
                          type ===
                          "info"
                            ? "system"
                            : type
                        }`,

                        notification.is_read
                          ? "notification-card--read"
                          : "notification-card--unread",

                        selected
                          ? "notification-card--selected"
                          : "",
                      ]
                        .filter(
                          Boolean,
                        )
                        .join(
                          " ",
                        )}
                    >

                      {/* SELECT */}

                      <button
                        type="button"
                        className={
                          selected
                            ? "notification-card__check notification-card__check--active"
                            : "notification-card__check"
                        }
                        onClick={() =>
                          toggleSelected(
                            notification.id,
                          )
                        }
                      >
                        <Check
                          size={13}
                        />
                      </button>

                      {/* ICON */}

                      <span className="notification-card__icon">
                        <Icon
                          size={22}
                        />
                      </span>

                      {/* CONTENT */}

                      <div className="notification-card__content">

                        <div className="notification-card__meta">

                          <span>
                            {notificationLabel(
                              notification.type,
                            )}
                          </span>

                          <i />

                          <time>
                            {relativeTime(
                              notification.created_at,
                            )}
                          </time>

                          {!notification.is_read && (
                            <b>
                              New
                            </b>
                          )}

                        </div>

                        <h3>
                          {
                            notification.title
                          }
                        </h3>

                        <p>
                          {
                            notification.message
                          }
                        </p>

                        <div className="notification-card__actions">

                          <button
                            type="button"
                            className="notification-card__primary"
                            onClick={() =>
                              void openNotification(
                                notification,
                              )
                            }
                          >
                            {getActionLabel(
                              notification.type,
                            )}

                            <ExternalLink
                              size={15}
                            />
                          </button>

                          {!notification.is_read && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleMarkRead(
                                  notification,
                                )
                              }
                            >
                              <CheckCheck
                                size={15}
                              />

                              Mark read
                            </button>
                          )}

                        </div>

                      </div>

                      {/* DELETE */}

                      <div className="notification-card__menu-wrap">

                        <button
                          type="button"
                          className="notification-card__menu-button"
                          title="Delete notification"
                          disabled={
                            deletingId ===
                            notification.id
                          }
                          onClick={() =>
                            void handleDelete(
                              notification,
                            )
                          }
                        >
                          {deletingId ===
                          notification.id ? (
                            <RefreshCw
                              size={19}
                            />
                          ) : (
                            <Trash2
                              size={19}
                            />
                          )}
                        </button>

                      </div>

                    </article>
                  );
                },
              )}

            </div>
          )}

        </main>

        {/* =================================================
            RIGHT SIDE
        ================================================= */}

        <aside className="notifications-page__side">

          {/* RECENT IMPORTANT */}

          <section className="notifications-page__pinned">

            <header>
              <span>
                <Pin
                  size={17}
                />

                Recent unread
              </span>

              <strong>
                {
                  recentImportant.length
                }
              </strong>
            </header>

            {recentImportant.length ===
            0 ? (
              <div className="notifications-page__pinned-empty">

                <CheckCheck
                  size={22}
                />

                <p>
                  No unread notifications.
                </p>

              </div>
            ) : (
              recentImportant.map(
                (item) => (
                  <button
                    key={
                      item.id
                    }
                    type="button"
                    onClick={() =>
                      void openNotification(
                        item,
                      )
                    }
                  >
                    <span>
                      <Star
                        size={15}
                      />
                    </span>

                    <div>
                      <strong>
                        {
                          item.title
                        }
                      </strong>

                      <small>
                        {relativeTime(
                          item.created_at,
                        )}
                      </small>
                    </div>

                    <ChevronRight
                      size={16}
                    />
                  </button>
                ),
              )
            )}

          </section>

          {/* INBOX HEALTH */}

          <section className="notifications-page__health">

            <span>
              <Sparkles
                size={18}
              />

              Productivity
            </span>

            <h3>
              Inbox health
            </h3>

            <div>
              <strong>
                {summary.total ===
                0
                  ? 100
                  : Math.round(
                      ((summary.total -
                        summary.unread) /
                        summary.total) *
                        100,
                    )}

                <small>
                  %
                </small>
              </strong>
            </div>

            <p>
              Review unread notifications
              and keep your SmartTap
              workspace up to date.
            </p>

          </section>

          {/* DELIVERY */}

          <section className="notifications-page__settings-card">

            <header>
              <Mail
                size={17}
              />

              Delivery preferences
            </header>

            <label>
              <div>
                <strong>
                  Email summaries
                </strong>

                <small>
                  Daily notification
                  digest
                </small>
              </div>

              <input
                type="checkbox"
                defaultChecked
              />
            </label>

            <label>
              <div>
                <strong>
                  Browser alerts
                </strong>

                <small>
                  Important live
                  updates
                </small>
              </div>

              <input
                type="checkbox"
                defaultChecked
              />
            </label>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/settings",
                )
              }
            >
              Open notification
              settings

              <ChevronRight
                size={16}
              />
            </button>

          </section>

        </aside>

      </section>

      {/* ===================================================
          BULK ACTION
      =================================================== */}

      {selectedIds.length >
        0 && (
        <div className="notifications-page__bulk">

          <div>
            <span>
              {
                selectedIds.length
              }
            </span>

            selected
          </div>

          <button
            type="button"
            onClick={() =>
              void markSelectedRead()
            }
          >
            <CheckCheck
              size={17}
            />

            Mark read
          </button>

          <button
            type="button"
            className="notifications-page__bulk-delete"
            onClick={() =>
              void deleteSelected()
            }
          >
            <Trash2
              size={17}
            />

            Delete
          </button>

          <button
            type="button"
            onClick={() =>
              setSelectedIds(
                [],
              )
            }
            aria-label="Clear selected notifications"
          >
            <X
              size={18}
            />
          </button>

        </div>
      )}

    </div>
  );
}