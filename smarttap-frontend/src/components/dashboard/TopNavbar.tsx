import {
  Bell,
  ChevronDown,
  Command,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { ROUTES } from "../../constants/routes";

import {
  getCurrentUser,
  type CurrentUser,
} from "../../services/api/userApi";

import { logoutUser } from "../../services/auth/authApi";

import "./TopNavbar.css";

type TopNavbarProps = {
  onOpenSidebar: () => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
};

type SearchItem = {
  label: string;
  description: string;
  path: string;
  keywords: string[];
};

const SEARCH_ITEMS: SearchItem[] = [
  {
    label: "Dashboard",
    description: "Open your business overview",
    path: ROUTES.DASHBOARD,
    keywords: ["overview", "home", "dashboard"],
  },
  {
    label: "My Cards",
    description: "Manage digital business cards",
    path: ROUTES.CARDS,
    keywords: ["cards", "digital identity", "profile"],
  },
  {
    label: "Leads",
    description: "View and manage sales opportunities",
    path: ROUTES.LEADS,
    keywords: ["lead", "sales", "opportunity"],
  },
  {
    label: "Customers",
    description: "Manage customer relationships",
    path: ROUTES.CUSTOMERS,
    keywords: ["customer", "crm", "contact"],
  },
  {
    label: "Analytics",
    description: "Explore performance insights",
    path: ROUTES.ANALYTICS,
    keywords: ["analytics", "chart", "performance"],
  },
  {
    label: "AI Assistant",
    description: "Open your intelligent business copilot",
    path: ROUTES.AI_ASSISTANT,
    keywords: ["ai", "assistant", "copilot"],
  },
  {
    label: "NFC",
    description: "Manage NFC devices and interactions",
    path: ROUTES.NFC,
    keywords: ["nfc", "tap", "device"],
  },
  {
    label: "QR Codes",
    description: "Manage dynamic QR experiences",
    path: ROUTES.QR,
    keywords: ["qr", "code", "scan"],
  },
];

const PAGE_TITLES: Record<string, string> = {
  [ROUTES.DASHBOARD]: "Dashboard",
  [ROUTES.CARDS]: "My Cards",
  [ROUTES.LEADS]: "Leads",
  [ROUTES.CUSTOMERS]: "Customers",
  [ROUTES.ANALYTICS]: "Analytics",
  [ROUTES.AI_ASSISTANT]: "AI Assistant",
  [ROUTES.NOTIFICATIONS]: "Notifications",
  [ROUTES.REPORTS]: "Reports",
  [ROUTES.NFC]: "NFC",
  [ROUTES.QR]: "QR Codes",
  [ROUTES.SETTINGS]: "Settings",
  [ROUTES.PROFILE]: "Profile",
};

export function TopNavbar({
  onOpenSidebar,
  isSidebarCollapsed,
  onToggleSidebar,
}: TopNavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const notificationMenuRef = useRef<HTMLDivElement | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] =
    useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [currentUser, setCurrentUser] =
    useState<CurrentUser | null>(null);

  const [isUserLoading, setIsUserLoading] =
    useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCurrentUser() {
      try {
        const user = await getCurrentUser();

        if (isMounted) {
          setCurrentUser(user);
        }
      } catch (error) {
        console.error(
          "Unable to load logged-in user in TopNavbar:",
          error,
        );

        if (isMounted) {
          setCurrentUser(null);
        }
      } finally {
        if (isMounted) {
          setIsUserLoading(false);
        }
      }
    }

    void loadCurrentUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const userName =
    currentUser?.full_name?.trim() || "";

  const userEmail =
    currentUser?.email?.trim() || "";

  const userRole =
    currentUser?.role?.trim() || "";

  const userInitials = useMemo(() => {
    if (!userName) {
      return "";
    }

    return userName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
  }, [userName]);

  const currentPageTitle = useMemo(() => {
    const exactTitle = PAGE_TITLES[location.pathname];

    if (exactTitle) {
      return exactTitle;
    }

    const matchingEntry = Object.entries(PAGE_TITLES).find(
      ([path]) =>
        path !== ROUTES.DASHBOARD &&
        location.pathname.startsWith(`${path}/`),
    );

    return matchingEntry?.[1] ?? "SmartTap";
  }, [location.pathname]);

  const filteredSearchItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return SEARCH_ITEMS.slice(0, 5);
    }

    return SEARCH_ITEMS.filter((item) => {
      const searchableText = [
        item.label,
        item.description,
        ...item.keywords,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    }).slice(0, 6);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyboardShortcut = (event: globalThis.KeyboardEvent) => {
      const isCommandShortcut =
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k";

      if (isCommandShortcut) {
        event.preventDefault();
        setIsSearchOpen(true);

        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 0);
      }

      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setIsProfileOpen(false);
        setIsNotificationOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyboardShortcut);

    return () => {
      window.removeEventListener("keydown", handleKeyboardShortcut);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }

      if (
        notificationMenuRef.current &&
        !notificationMenuRef.current.contains(target)
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = isDarkMode
      ? "dark"
      : "light";
  }, [isDarkMode]);

  const handleSearchItemSelect = (item: SearchItem) => {
    navigate(item.path);
    setSearchQuery("");
    setIsSearchOpen(false);
  };

  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key === "Enter" &&
      filteredSearchItems.length > 0
    ) {
      handleSearchItemSelect(filteredSearchItems[0]);
    }
  };

  const handleToggleNotifications = () => {
    setIsNotificationOpen((currentValue) => !currentValue);
    setIsProfileOpen(false);
  };

  const handleToggleProfile = () => {
    setIsProfileOpen((currentValue) => !currentValue);
    setIsNotificationOpen(false);
  };

  const handleLogout = () => {
    logoutUser();

    window.sessionStorage.removeItem("smarttap.user");

    toast.success("You have been signed out securely.");

    navigate(ROUTES.AUTH.LOGIN, {
      replace: true,
    });
  };

  return (
    <header className="top-navbar">
      <div className="top-navbar__left">
        <button
          type="button"
          className="top-navbar__mobile-menu"
          aria-label="Open navigation menu"
          onClick={onOpenSidebar}
        >
          <Menu size={22} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="top-navbar__desktop-collapse"
          aria-label={
            isSidebarCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          title={
            isSidebarCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          onClick={onToggleSidebar}
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <div className="top-navbar__page-info">
          <span className="top-navbar__eyebrow">
            SmartTap Workspace
          </span>

          <strong>{currentPageTitle}</strong>
        </div>
      </div>

      <div className="top-navbar__center">
        <button
          type="button"
          className="top-navbar__search-trigger"
          aria-label="Open global search"
          onClick={() => {
            setIsSearchOpen(true);

            window.setTimeout(() => {
              searchInputRef.current?.focus();
            }, 0);
          }}
        >
          <Search size={19} aria-hidden="true" />

          <span>Search SmartTap</span>

          <kbd>
            <Command size={13} aria-hidden="true" />
            K
          </kbd>
        </button>
      </div>

      <div className="top-navbar__actions">
        <div
          className="top-navbar__status"
          title="All systems operational"
        >
          <span />

          <strong>Online</strong>
        </div>

        <button
          type="button"
          className="top-navbar__action-button"
          aria-label={
            isDarkMode
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          title={
            isDarkMode
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          onClick={() => {
            setIsDarkMode((currentValue) => !currentValue);
          }}
        >
          {isDarkMode ? (
            <Sun size={20} aria-hidden="true" />
          ) : (
            <Moon size={20} aria-hidden="true" />
          )}
        </button>

        <div
          ref={notificationMenuRef}
          className="top-navbar__menu-wrapper"
        >
          <button
            type="button"
            className="top-navbar__action-button top-navbar__notification-button"
            aria-label="Open notifications"
            aria-expanded={isNotificationOpen}
            onClick={handleToggleNotifications}
          >
            <Bell size={20} aria-hidden="true" />

            {false && (
              <span className="top-navbar__notification-count">
                0
              </span>
            )}
          </button>

          {isNotificationOpen && (
            <div className="top-navbar__dropdown top-navbar__notification-dropdown">
              <div className="top-navbar__dropdown-header">
                <div>
                  <span>Notifications</span>
                  <strong>Latest updates</strong>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toast("No unread notifications.");
                  }}
                >
                  Mark all read
                </button>
              </div>

              <div className="top-navbar__notification-list">
                <div className="top-navbar__search-empty">
                  <Bell size={25} aria-hidden="true" />

                  <strong>No notifications yet</strong>

                  <span>
                    Real notifications will appear here when your
                    SmartTap account receives them.
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="top-navbar__dropdown-footer"
                onClick={() => {
                  navigate(ROUTES.NOTIFICATIONS);
                  setIsNotificationOpen(false);
                }}
              >
                View all notifications
              </button>
            </div>
          )}
        </div>

        <div
          ref={profileMenuRef}
          className="top-navbar__menu-wrapper"
        >
          <button
            type="button"
            className="top-navbar__profile"
            aria-label="Open profile menu"
            aria-expanded={isProfileOpen}
            onClick={handleToggleProfile}
          >
            <span className="top-navbar__profile-avatar">
              {isUserLoading
                ? "..."
                : userInitials || "?"}
            </span>

            <span className="top-navbar__profile-content">
              <strong>
                {isUserLoading
                  ? "Loading..."
                  : userName || "Not authenticated"}
              </strong>

              <span>
                {isUserLoading
                  ? "Loading account"
                  : userRole || "Role not set"}
              </span>
            </span>

            <ChevronDown
              size={17}
              className={
                isProfileOpen
                  ? "top-navbar__profile-chevron top-navbar__profile-chevron--open"
                  : "top-navbar__profile-chevron"
              }
              aria-hidden="true"
            />
          </button>

          {isProfileOpen && (
            <div className="top-navbar__dropdown top-navbar__profile-dropdown">
              <div className="top-navbar__profile-summary">
                <span className="top-navbar__profile-summary-avatar">
                  {isUserLoading
                    ? "..."
                    : userInitials || "?"}
                </span>

                <div>
                  <strong>
                    {isUserLoading
                      ? "Loading..."
                      : userName || "Not authenticated"}
                  </strong>

                  <span>
                    {isUserLoading
                      ? "Loading account..."
                      : userEmail || "No email available"}
                  </span>
                </div>
              </div>

              <div className="top-navbar__profile-menu">
                <button
                  type="button"
                  onClick={() => {
                    navigate(ROUTES.PROFILE);
                    setIsProfileOpen(false);
                  }}
                >
                  <UserRound size={18} aria-hidden="true" />
                  
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate(ROUTES.SETTINGS);
                    setIsProfileOpen(false);
                  }}
                >
                  <Settings size={18} aria-hidden="true" />
                  Workspace settings
                </button>
              </div>

              <button
                type="button"
                className="top-navbar__logout"
                onClick={handleLogout}
              >
                Sign out securely
              </button>
            </div>
          )}
        </div>
      </div>

      {isSearchOpen && (
        <div
          className="top-navbar__search-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsSearchOpen(false);
            }
          }}
        >
          <section
            className="top-navbar__search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search SmartTap"
          >
            <div className="top-navbar__search-input-wrapper">
              <Search size={21} aria-hidden="true" />

              <input
                ref={searchInputRef}
                type="search"
                placeholder="Search pages, tools and actions..."
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                }}
                onKeyDown={handleSearchKeyDown}
              />

              <kbd>ESC</kbd>
            </div>

            <div className="top-navbar__search-results">
              <div className="top-navbar__search-results-header">
                <span>
                  {searchQuery
                    ? "Search results"
                    : "Quick navigation"}
                </span>

                <small>
                  Press Enter to open the first result
                </small>
              </div>

              {filteredSearchItems.length > 0 ? (
                filteredSearchItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    className="top-navbar__search-result"
                    onClick={() => {
                      handleSearchItemSelect(item);
                    }}
                  >
                    <span className="top-navbar__search-result-icon">
                      <Search size={17} />
                    </span>

                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>

                    <ArrowIndicator />
                  </button>
                ))
              ) : (
                <div className="top-navbar__search-empty">
                  <Search size={25} aria-hidden="true" />

                  <strong>No matching results</strong>

                  <span>
                    Try searching for Dashboard, Leads, Cards or
                    Analytics.
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </header>
  );
}

function ArrowIndicator() {
  return (
    <span className="top-navbar__search-result-arrow">
      →
    </span>
  );
}