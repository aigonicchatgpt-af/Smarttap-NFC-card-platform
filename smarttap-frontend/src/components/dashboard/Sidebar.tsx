import {
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ContactRound,
  CreditCard,
  LayoutDashboard,
  ListChecks,
  LogOut,
  QrCode,
  RadioTower,
  Settings,
  Sparkles,
  UsersRound,
  Wifi,
  X,
} from "lucide-react";

import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import { ROUTES } from "../../constants/routes";

import "./Sidebar.css";

/* =========================================================
   TYPES
========================================================= */

type SidebarProps = {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
};

type SidebarNavigationItem = {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  description?: string;
};

type SidebarNavigationSection = {
  title: string;
  items: SidebarNavigationItem[];
};

/* =========================================================
   NAVIGATION
========================================================= */

const SIDEBAR_SECTIONS: SidebarNavigationSection[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Dashboard",
        path: ROUTES.DASHBOARD,
        icon: LayoutDashboard,
        description: "Business overview",
      },

      {
        label: "My Cards",
        path: ROUTES.CARDS,
        icon: CreditCard,
        description: "Digital identities",
      },

      {
        label: "Leads",
        path: ROUTES.LEADS,
        icon: ContactRound,
        description: "Sales opportunities",
        badge: "12",
      },

      {
        label: "Customers",
        path: ROUTES.CUSTOMERS,
        icon: UsersRound,
        description: "Customer relationships",
      },

      {
        label: "Appointments",
        path: ROUTES.APPOINTMENTS,
        icon: CalendarDays,
        description: "Meetings and schedules",
      },

      {
        label: "Follow-ups",
        path: ROUTES.FOLLOW_UPS,
        icon: ListChecks,
        description: "Customer follow-up tasks",
      },
    ],
  },

  {
    title: "Intelligence",
    items: [
      {
        label: "Analytics",
        path: ROUTES.ANALYTICS,
        icon: BarChart3,
        description: "Performance insights",
      },

      {
        label: "AI Assistant",
        path: ROUTES.AI_ASSISTANT,
        icon: Bot,
        description: "Smart business copilot",
        badge: "AI",
      },

      {
        label: "Notifications",
        path: ROUTES.NOTIFICATIONS,
        icon: Bell,
        description: "Updates and alerts",
        badge: "4",
      },

      {
        label: "Reports",
        path: ROUTES.REPORTS,
        icon: BarChart3,
        description: "Business reporting",
      },
    ],
  },

  {
    title: "Smart Connections",
    items: [
      {
        label: "NFC",
        path: ROUTES.NFC,
        icon: RadioTower,
        description: "NFC devices and taps",
      },

      {
        label: "QR Codes",
        path: ROUTES.QR,
        icon: QrCode,
        description: "Dynamic QR management",
      },
    ],
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export function Sidebar({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  /* =======================================================
     MOBILE NAVIGATION
  ======================================================= */

  const handleNavigation = () => {
    if (window.innerWidth <= 1024) {
      onClose();
    }
  };

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {
    /*
     * Backend integration point:
     *
     * await authService.logout();
     * authStore.clearSession();
     */

    window.localStorage.removeItem(
      "smarttap.accessToken",
    );

    window.localStorage.removeItem(
      "smarttap.refreshToken",
    );

    window.sessionStorage.removeItem(
      "smarttap.user",
    );

    toast.success(
      "You have been signed out securely.",
    );

    navigate(
      ROUTES.AUTH.LOGIN,
      {
        replace: true,
      },
    );
  };

  /* =======================================================
     ACTIVE ROUTE
  ======================================================= */

  const isRouteActive = (
    path: string,
  ): boolean => {
    if (
      path === ROUTES.DASHBOARD
    ) {
      return (
        location.pathname ===
        path
      );
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(
        `${path}/`,
      )
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <aside
      className={[
        "sidebar",
        isOpen
          ? "sidebar--open"
          : "",
        isCollapsed
          ? "sidebar--collapsed"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="SmartTap primary navigation"
    >
      {/* ===================================================
          BACKGROUND
      =================================================== */}

      <div
        className="sidebar__background-grid"
        aria-hidden="true"
      />

      <div
        className="sidebar__background-glow"
        aria-hidden="true"
      />

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="sidebar__header">
        <button
          type="button"
          className="sidebar__brand"
          aria-label="Open SmartTap dashboard"
          title={
            isCollapsed
              ? "SmartTap"
              : "SmartTap Dashboard"
          }
          onClick={() => {
            navigate(
              ROUTES.DASHBOARD,
            );

            handleNavigation();
          }}
        >
          <span className="sidebar__brand-mark">
            <Wifi
              size={23}
              strokeWidth={2.8}
              aria-hidden="true"
            />
          </span>

          <span className="sidebar__brand-content">
            <strong>
              SmartTap
            </strong>

            <span>
              Powered by AiGONIC
            </span>
          </span>
        </button>

        <button
          type="button"
          className="sidebar__mobile-close"
          aria-label="Close navigation menu"
          onClick={onClose}
        >
          <X
            size={21}
            aria-hidden="true"
          />
        </button>
      </header>

      {/* ===================================================
          WORKSPACE CARD
      =================================================== */}

      <div className="sidebar__workspace-card">
        <div className="sidebar__workspace-icon">
          <Sparkles
            size={19}
            aria-hidden="true"
          />
        </div>

        <div className="sidebar__workspace-content">
          <span>
            Active workspace
          </span>

          <strong>
            AiGONIC Enterprise
          </strong>
        </div>

        <span
          className="sidebar__workspace-status"
          title="Workspace active"
        />
      </div>

      {/* ===================================================
          NAVIGATION
      =================================================== */}

      <nav className="sidebar__navigation">
        {SIDEBAR_SECTIONS.map(
          (section) => (
            <section
              key={section.title}
              className="sidebar__section"
              aria-label={
                section.title
              }
            >
              <p className="sidebar__section-title">
                {section.title}
              </p>

              <div className="sidebar__section-items">
                {section.items.map(
                  (item) => {
                    const Icon =
                      item.icon;

                    const active =
                      isRouteActive(
                        item.path,
                      );

                    return (
                      <NavLink
                        key={
                          item.path
                        }
                        to={
                          item.path
                        }
                        className={[
                          "sidebar__nav-item",
                          active
                            ? "sidebar__nav-item--active"
                            : "",
                        ]
                          .filter(
                            Boolean,
                          )
                          .join(
                            " ",
                          )}
                        title={
                          isCollapsed
                            ? item.label
                            : undefined
                        }
                        aria-current={
                          active
                            ? "page"
                            : undefined
                        }
                        onClick={
                          handleNavigation
                        }
                      >
                        <span className="sidebar__nav-active-line" />

                        <span className="sidebar__nav-icon">
                          <Icon
                            size={20}
                            strokeWidth={
                              active
                                ? 2.4
                                : 2
                            }
                            aria-hidden="true"
                          />
                        </span>

                        <span className="sidebar__nav-content">
                          <strong>
                            {item.label}
                          </strong>

                          {item.description && (
                            <span>
                              {
                                item.description
                              }
                            </span>
                          )}
                        </span>

                        {item.badge && (
                          <span
                            className={[
                              "sidebar__nav-badge",
                              item.badge ===
                              "AI"
                                ? "sidebar__nav-badge--ai"
                                : "",
                            ]
                              .filter(
                                Boolean,
                              )
                              .join(
                                " ",
                              )}
                          >
                            {
                              item.badge
                            }
                          </span>
                        )}
                      </NavLink>
                    );
                  },
                )}
              </div>
            </section>
          ),
        )}
      </nav>

      {/* ===================================================
          FOOTER
      =================================================== */}

      <div className="sidebar__footer">
        <NavLink
          to={ROUTES.SETTINGS}
          className={({
            isActive,
          }) =>
            [
              "sidebar__footer-action",
              isActive
                ? "sidebar__footer-action--active"
                : "",
            ]
              .filter(Boolean)
              .join(" ")
          }
          title={
            isCollapsed
              ? "Settings"
              : undefined
          }
          onClick={
            handleNavigation
          }
        >
          <Settings
            size={20}
            aria-hidden="true"
          />

          <span>
            Settings
          </span>
        </NavLink>

        <button
          type="button"
          className="sidebar__footer-action sidebar__footer-action--logout"
          title={
            isCollapsed
              ? "Sign out"
              : undefined
          }
          onClick={
            handleLogout
          }
        >
          <LogOut
            size={20}
            aria-hidden="true"
          />

          <span>
            Sign out securely
          </span>
        </button>

        <button
          type="button"
          className="sidebar__collapse-button"
          aria-label={
            isCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          title={
            isCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          onClick={
            onToggleCollapse
          }
        >
          {isCollapsed ? (
            <ChevronRight
              size={19}
              aria-hidden="true"
            />
          ) : (
            <ChevronLeft
              size={19}
              aria-hidden="true"
            />
          )}

          <span>
            {isCollapsed
              ? "Expand"
              : "Collapse sidebar"}
          </span>
        </button>
      </div>
    </aside>
  );
}