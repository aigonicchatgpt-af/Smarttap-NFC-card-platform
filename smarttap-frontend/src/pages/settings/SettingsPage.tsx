import {
  AlertTriangle,
  Bell,
  Bot,
  Building2,
  Check,
  ChevronRight,
  CircleHelp,
  CloudDownload,
  CreditCard,
  Database,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Laptop2,
  LockKeyhole,
  LogOut,
  Mail,
  MonitorCog,
  Moon,
  Palette,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserRound,
  WandSparkles,
  X,
} from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";

import "./SettingsPage.css";

type ThemeMode = "light" | "dark" | "system";
type AccentColor =
  | "purple"
  | "blue"
  | "pink"
  | "green"
  | "orange";

type AiTone =
  | "professional"
  | "friendly"
  | "concise"
  | "creative";

type SettingsState = {
  profile: {
    fullName: string;
    email: string;
    phone: string;
    jobTitle: string;
    bio: string;
    avatar: string;
  };
  workspace: {
    companyName: string;
    website: string;
    industry: string;
    companySize: string;
    timezone: string;
    language: string;
  };
  appearance: {
    theme: ThemeMode;
    accent: AccentColor;
    compactMode: boolean;
    animations: boolean;
  };
  notifications: {
    email: boolean;
    browser: boolean;
    whatsapp: boolean;
    leads: boolean;
    customers: boolean;
    meetings: boolean;
    reports: boolean;
    security: boolean;
  };
  aigo: {
    enabled: boolean;
    tone: AiTone;
    suggestions: boolean;
    analytics: boolean;
    autoSummary: boolean;
    language: string;
  };
  security: {
    twoFactor: boolean;
    loginAlerts: boolean;
    sessionTimeout: string;
  };
};

type Session = {
  id: string;
  device: string;
  location: string;
  browser: string;
  lastActive: string;
  current: boolean;
};

const STORAGE_KEY =
  "smarttap.settings.v1";

const DEFAULT_SETTINGS: SettingsState = {
  profile: {
    fullName: "Arun N.",
    email: "arun@aigonicai.com",
    phone: "+91 83007 91899",
    jobTitle: "Workspace Admin",
    bio:
      "Building intelligent digital experiences with SmartTap and AiGONIC.",
    avatar: "",
  },
  workspace: {
    companyName: "AiGONIC Enterprise",
    website: "www.aigonicai.com",
    industry: "Artificial Intelligence",
    companySize: "11-50",
    timezone: "Asia/Kolkata",
    language: "English",
  },
  appearance: {
    theme: "light",
    accent: "purple",
    compactMode: false,
    animations: true,
  },
  notifications: {
    email: true,
    browser: true,
    whatsapp: false,
    leads: true,
    customers: true,
    meetings: true,
    reports: true,
    security: true,
  },
  aigo: {
    enabled: true,
    tone: "professional",
    suggestions: true,
    analytics: true,
    autoSummary: true,
    language: "English",
  },
  security: {
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: "30",
  },
};

const DEFAULT_SESSIONS: Session[] = [
  {
    id: "current",
    device: "Windows Desktop",
    location: "Chennai, India",
    browser: "Chrome",
    lastActive: "Active now",
    current: true,
  },
  {
    id: "mobile",
    device: "Android Phone",
    location: "Chennai, India",
    browser: "Chrome Mobile",
    lastActive: "2 hours ago",
    current: false,
  },
  {
    id: "laptop",
    device: "MacBook Pro",
    location: "Bengaluru, India",
    browser: "Safari",
    lastActive: "3 days ago",
    current: false,
  },
];

const ACCENTS: Array<{
  id: AccentColor;
  label: string;
}> = [
  { id: "purple", label: "Royal Purple" },
  { id: "blue", label: "Electric Blue" },
  { id: "pink", label: "Vibrant Pink" },
  { id: "green", label: "Fresh Green" },
  { id: "orange", label: "Warm Orange" },
];

function readSettings(): SettingsState {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_SETTINGS),
      );

      return DEFAULT_SETTINGS;
    }

    const parsed =
      JSON.parse(stored) as Partial<SettingsState>;

    return {
      profile: {
        ...DEFAULT_SETTINGS.profile,
        ...parsed.profile,
      },
      workspace: {
        ...DEFAULT_SETTINGS.workspace,
        ...parsed.workspace,
      },
      appearance: {
        ...DEFAULT_SETTINGS.appearance,
        ...parsed.appearance,
      },
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...parsed.notifications,
      },
      aigo: {
        ...DEFAULT_SETTINGS.aigo,
        ...parsed.aigo,
      },
      security: {
        ...DEFAULT_SETTINGS.security,
        ...parsed.security,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function downloadJson(
  data: unknown,
  fileName: string,
): void {
  const blob =
    new Blob(
      [JSON.stringify(data, null, 2)],
      {
        type: "application/json",
      },
    );

  const url =
    URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={
        checked
          ? "settings-toggle settings-toggle--active"
          : "settings-toggle"
      }
      aria-label={label}
      aria-pressed={checked}
      onClick={() =>
        onChange(!checked)
      }
    >
      <span />
    </button>
  );
}

export function SettingsPage() {
  const avatarInputRef =
    useRef<HTMLInputElement | null>(null);

  const [settings, setSettings] =
    useState<SettingsState>(
      DEFAULT_SETTINGS,
    );

  const [savedSettings, setSavedSettings] =
    useState<SettingsState>(
      DEFAULT_SETTINGS,
    );

  const [sessions, setSessions] =
    useState<Session[]>(
      DEFAULT_SESSIONS,
    );

  const [showPasswordModal, setShowPasswordModal] =
    useState(false);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [showResetModal, setShowResetModal] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [passwords, setPasswords] =
    useState({
      current: "",
      next: "",
      confirm: "",
    });

  const [deleteText, setDeleteText] =
    useState("");

  useEffect(() => {
    const loaded =
      readSettings();

    setSettings(loaded);
    setSavedSettings(loaded);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme =
      settings.appearance.theme;

    document.documentElement.dataset.accent =
      settings.appearance.accent;

    document.documentElement.dataset.compact =
      settings.appearance.compactMode
        ? "true"
        : "false";

    document.documentElement.dataset.animations =
      settings.appearance.animations
        ? "true"
        : "false";
  }, [settings.appearance]);

  const hasChanges =
    useMemo(
      () =>
        JSON.stringify(settings) !==
        JSON.stringify(savedSettings),
      [settings, savedSettings],
    );

  const profileCompletion =
    useMemo(() => {
      const fields = [
        settings.profile.fullName,
        settings.profile.email,
        settings.profile.phone,
        settings.profile.jobTitle,
        settings.profile.bio,
        settings.workspace.companyName,
        settings.workspace.website,
      ];

      return Math.round(
        (fields.filter(Boolean).length /
          fields.length) *
          100,
      );
    }, [settings]);

  const securityScore =
    useMemo(() => {
      let score = 50;

      if (
        settings.security.twoFactor
      ) {
        score += 25;
      }

      if (
        settings.security.loginAlerts
      ) {
        score += 15;
      }

      if (
        Number(
          settings.security.sessionTimeout,
        ) <= 30
      ) {
        score += 10;
      }

      return Math.min(score, 100);
    }, [settings.security]);

  const updateProfile = (
    key: keyof SettingsState["profile"],
    value: string,
  ) => {
    setSettings((current) => ({
      ...current,
      profile: {
        ...current.profile,
        [key]: value,
      },
    }));
  };

  const updateWorkspace = (
    key: keyof SettingsState["workspace"],
    value: string,
  ) => {
    setSettings((current) => ({
      ...current,
      workspace: {
        ...current.workspace,
        [key]: value,
      },
    }));
  };

  const updateAppearance = <
    K extends keyof SettingsState["appearance"],
  >(
    key: K,
    value: SettingsState["appearance"][K],
  ) => {
    setSettings((current) => ({
      ...current,
      appearance: {
        ...current.appearance,
        [key]: value,
      },
    }));
  };

  const updateNotification = (
    key: keyof SettingsState["notifications"],
    value: boolean,
  ) => {
    setSettings((current) => ({
      ...current,
      notifications: {
        ...current.notifications,
        [key]: value,
      },
    }));
  };

  const updateAiGO = <
    K extends keyof SettingsState["aigo"],
  >(
    key: K,
    value: SettingsState["aigo"][K],
  ) => {
    setSettings((current) => ({
      ...current,
      aigo: {
        ...current.aigo,
        [key]: value,
      },
    }));
  };

  const updateSecurity = <
    K extends keyof SettingsState["security"],
  >(
    key: K,
    value: SettingsState["security"][K],
  ) => {
    setSettings((current) => ({
      ...current,
      security: {
        ...current.security,
        [key]: value,
      },
    }));
  };

  const saveSettings = () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings),
    );

    setSavedSettings(settings);

    toast.success(
      "Settings saved successfully.",
    );
  };

  const handleAvatar = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith("image/")
    ) {
      toast.error(
        "Select a valid image.",
      );
      return;
    }

    if (
      file.size >
      2 * 1024 * 1024
    ) {
      toast.error(
        "Image must be below 2 MB.",
      );
      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      updateProfile(
        "avatar",
        String(reader.result),
      );

      toast.success(
        "Profile photo updated.",
      );
    };

    reader.readAsDataURL(file);
  };

  const changePassword = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !passwords.current ||
      !passwords.next ||
      !passwords.confirm
    ) {
      toast.error(
        "Complete all password fields.",
      );
      return;
    }

    if (
      passwords.next.length < 8
    ) {
      toast.error(
        "New password must contain at least 8 characters.",
      );
      return;
    }

    if (
      passwords.next !==
      passwords.confirm
    ) {
      toast.error(
        "New passwords do not match.",
      );
      return;
    }

    setPasswords({
      current: "",
      next: "",
      confirm: "",
    });

    setShowPasswordModal(false);

    toast.success(
      "Password changed successfully.",
    );
  };

  const revokeSession = (
    sessionId: string,
  ) => {
    setSessions((current) =>
      current.filter(
        (session) =>
          session.id !== sessionId,
      ),
    );

    toast.success(
      "Session revoked.",
    );
  };

  const resetSettings = () => {
    setSettings(
      DEFAULT_SETTINGS,
    );

    setSavedSettings(
      DEFAULT_SETTINGS,
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(DEFAULT_SETTINGS),
    );

    setShowResetModal(false);

    toast.success(
      "Settings restored to defaults.",
    );
  };

  const deleteWorkspace = () => {
    if (
      deleteText !==
      "DELETE"
    ) {
      toast.error(
        'Type "DELETE" to continue.',
      );
      return;
    }

    localStorage.removeItem(
      STORAGE_KEY,
    );

    setDeleteText("");
    setShowDeleteModal(false);

    toast.success(
      "Workspace deletion request submitted.",
    );
  };

  return (
    <div className="dashboard-page settings-page">
      <header className="settings-page__hero">
        <div>
          <span className="settings-page__eyebrow">
            <Sparkles
              size={15}
            />
            SmartTap control center
          </span>

          <h1>
            Settings
          </h1>

          <p>
            Personalize your profile, workspace,
            appearance, notifications, AiGO,
            security and subscription from one
            colorful enterprise control center.
          </p>

          <div className="settings-page__hero-actions">
            <button
              type="button"
              className="settings-page__primary-button"
              disabled={!hasChanges}
              onClick={
                saveSettings
              }
            >
              <Save
                size={18}
              />
              Save changes
            </button>

            <button
              type="button"
              className="settings-page__secondary-button"
              disabled={!hasChanges}
              onClick={() =>
                setSettings(
                  savedSettings,
                )
              }
            >
              <RefreshCw
                size={18}
              />
              Discard changes
            </button>
          </div>
        </div>

        <div className="settings-page__hero-visual">
          <span className="settings-page__hero-glow" />

          <article className="settings-page__profile-score">
            <div
              style={{
                background: `conic-gradient(#a855f7 0 ${profileCompletion}%, rgba(255,255,255,.14) ${profileCompletion}% 100%)`,
              }}
            >
              <strong>
                {profileCompletion}
                <small>
                  %
                </small>
              </strong>
            </div>

            <span>
              <small>
                Profile completion
              </small>

              <strong>
                Looking great!
              </strong>
            </span>
          </article>

          <article className="settings-page__security-score">
            <ShieldCheck
              size={22}
            />

            <div>
              <small>
                Security health
              </small>

              <strong>
                {securityScore}%
              </strong>
            </div>
          </article>

          <article className="settings-page__workspace-status">
            <Building2
              size={21}
            />

            <div>
              <small>
                Active workspace
              </small>

              <strong>
                {
                  settings.workspace
                    .companyName
                }
              </strong>
            </div>

            <i />
          </article>
        </div>
      </header>

      {hasChanges && (
        <section className="settings-page__unsaved">
          <span>
            <AlertTriangle
              size={17}
            />
          </span>

          <div>
            <strong>
              You have unsaved changes
            </strong>

            <small>
              Save your updates before leaving
              this page.
            </small>
          </div>

          <button
            type="button"
            onClick={
              saveSettings
            }
          >
            Save now
          </button>
        </section>
      )}

      <section className="settings-page__overview">
        {[
          {
            label: "Profile",
            text: `${profileCompletion}% complete`,
            icon: UserRound,
            className: "profile",
          },
          {
            label: "Workspace",
            text:
              settings.workspace
                .companyName,
            icon: Building2,
            className: "workspace",
          },
          {
            label: "Security",
            text: `${securityScore}% protected`,
            icon: ShieldCheck,
            className: "security",
          },
          {
            label: "AiGO",
            text:
              settings.aigo.enabled
                ? "Enabled"
                : "Disabled",
            icon: Bot,
            className: "aigo",
          },
          {
            label: "Plan",
            text: "Business",
            icon: CreditCard,
            className: "billing",
          },
        ].map(
          ({
            label,
            text,
            icon: Icon,
            className,
          }) => (
            <article
              key={label}
              className={`settings-page__overview-card settings-page__overview-card--${className}`}
            >
              <span>
                <Icon
                  size={21}
                />
              </span>

              <div>
                <small>
                  {label}
                </small>

                <strong>
                  {text}
                </strong>
              </div>
            </article>
          ),
        )}
      </section>

      <section className="settings-page__grid">
        <article className="settings-card settings-card--profile">
          <header>
            <span>
              <UserRound
                size={21}
              />
            </span>

            <div>
              <small>
                Personal profile
              </small>

              <h2>
                Your identity
              </h2>

              <p>
                Update how you appear across
                SmartTap.
              </p>
            </div>
          </header>

          <div className="settings-card__avatar-row">
            <button
              type="button"
              className="settings-card__avatar"
              onClick={() =>
                avatarInputRef.current?.click()
              }
            >
              {settings.profile.avatar ? (
                <img
                  src={
                    settings.profile.avatar
                  }
                  alt="Profile"
                />
              ) : (
                settings.profile.fullName
                  .split(" ")
                  .map(
                    (word) =>
                      word.charAt(0),
                  )
                  .slice(0, 2)
                  .join("")
              )}

              <span>
                <Upload
                  size={15}
                />
              </span>
            </button>

            <div>
              <strong>
                Profile photo
              </strong>

              <small>
                PNG or JPG, maximum 2 MB
              </small>

              <button
                type="button"
                onClick={() =>
                  avatarInputRef.current?.click()
                }
              >
                Upload new photo
              </button>
            </div>

            <input
              ref={
                avatarInputRef
              }
              type="file"
              accept="image/*"
              hidden
              onChange={
                handleAvatar
              }
            />
          </div>

          <div className="settings-form-grid">
            <label>
              Full name
              <input
                value={
                  settings.profile
                    .fullName
                }
                onChange={(event) =>
                  updateProfile(
                    "fullName",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              Job title
              <input
                value={
                  settings.profile
                    .jobTitle
                }
                onChange={(event) =>
                  updateProfile(
                    "jobTitle",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                value={
                  settings.profile
                    .email
                }
                onChange={(event) =>
                  updateProfile(
                    "email",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              Phone number
              <input
                value={
                  settings.profile
                    .phone
                }
                onChange={(event) =>
                  updateProfile(
                    "phone",
                    event.target.value,
                  )
                }
              />
            </label>

            <label className="settings-form-grid__full">
              Bio
              <textarea
                rows={4}
                value={
                  settings.profile.bio
                }
                onChange={(event) =>
                  updateProfile(
                    "bio",
                    event.target.value,
                  )
                }
              />
            </label>
          </div>
        </article>

        <article className="settings-card settings-card--workspace">
          <header>
            <span>
              <Building2
                size={21}
              />
            </span>

            <div>
              <small>
                Workspace profile
              </small>

              <h2>
                Company details
              </h2>

              <p>
                Control your organization
                information.
              </p>
            </div>
          </header>

          <div className="settings-form-grid">
            <label className="settings-form-grid__full">
              Company name
              <input
                value={
                  settings.workspace
                    .companyName
                }
                onChange={(event) =>
                  updateWorkspace(
                    "companyName",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              Website
              <input
                value={
                  settings.workspace
                    .website
                }
                onChange={(event) =>
                  updateWorkspace(
                    "website",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              Industry
              <input
                value={
                  settings.workspace
                    .industry
                }
                onChange={(event) =>
                  updateWorkspace(
                    "industry",
                    event.target.value,
                  )
                }
              />
            </label>

            <label>
              Company size
              <select
                value={
                  settings.workspace
                    .companySize
                }
                onChange={(event) =>
                  updateWorkspace(
                    "companySize",
                    event.target.value,
                  )
                }
              >
                <option value="1-10">
                  1–10
                </option>
                <option value="11-50">
                  11–50
                </option>
                <option value="51-200">
                  51–200
                </option>
                <option value="201-500">
                  201–500
                </option>
                <option value="500+">
                  500+
                </option>
              </select>
            </label>

            <label>
              Timezone
              <select
                value={
                  settings.workspace
                    .timezone
                }
                onChange={(event) =>
                  updateWorkspace(
                    "timezone",
                    event.target.value,
                  )
                }
              >
                <option value="Asia/Kolkata">
                  Asia/Kolkata
                </option>
                <option value="UTC">
                  UTC
                </option>
                <option value="Asia/Singapore">
                  Asia/Singapore
                </option>
                <option value="Europe/London">
                  Europe/London
                </option>
                <option value="America/New_York">
                  America/New York
                </option>
              </select>
            </label>

            <label className="settings-form-grid__full">
              Workspace language
              <select
                value={
                  settings.workspace
                    .language
                }
                onChange={(event) =>
                  updateWorkspace(
                    "language",
                    event.target.value,
                  )
                }
              >
                <option>
                  English
                </option>
                <option>
                  Tamil
                </option>
                <option>
                  Hindi
                </option>
              </select>
            </label>
          </div>
        </article>

        <article className="settings-card settings-card--appearance">
          <header>
            <span>
              <Palette
                size={21}
              />
            </span>

            <div>
              <small>
                Appearance
              </small>

              <h2>
                Make it yours
              </h2>

              <p>
                Personalize theme, color and
                motion.
              </p>
            </div>
          </header>

          <div className="settings-theme-grid">
            {[
              {
                id: "light",
                label: "Light",
                icon: Sun,
              },
              {
                id: "dark",
                label: "Dark",
                icon: Moon,
              },
              {
                id: "system",
                label: "System",
                icon: MonitorCog,
              },
            ].map(
              ({
                id,
                label,
                icon: Icon,
              }) => (
                <button
                  key={id}
                  type="button"
                  className={
                    settings.appearance
                      .theme === id
                      ? "settings-theme-card settings-theme-card--active"
                      : "settings-theme-card"
                  }
                  onClick={() =>
                    updateAppearance(
                      "theme",
                      id as ThemeMode,
                    )
                  }
                >
                  <span>
                    <Icon
                      size={20}
                    />
                  </span>

                  <strong>
                    {label}
                  </strong>

                  <i>
                    {settings.appearance
                      .theme === id && (
                      <Check
                        size={14}
                      />
                    )}
                  </i>
                </button>
              ),
            )}
          </div>

          <div className="settings-accent-section">
            <strong>
              Accent color
            </strong>

            <div>
              {ACCENTS.map(
                (accent) => (
                  <button
                    key={accent.id}
                    type="button"
                    className={
                      settings.appearance
                        .accent ===
                      accent.id
                        ? `settings-accent settings-accent--${accent.id} settings-accent--active`
                        : `settings-accent settings-accent--${accent.id}`
                    }
                    aria-label={
                      accent.label
                    }
                    onClick={() =>
                      updateAppearance(
                        "accent",
                        accent.id,
                      )
                    }
                  >
                    <Check
                      size={14}
                    />
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="settings-option-list">
            <div>
              <span>
                <MonitorCog
                  size={18}
                />
              </span>

              <div>
                <strong>
                  Compact mode
                </strong>

                <small>
                  Reduce spacing for more content
                </small>
              </div>

              <Toggle
                checked={
                  settings.appearance
                    .compactMode
                }
                label="Toggle compact mode"
                onChange={(value) =>
                  updateAppearance(
                    "compactMode",
                    value,
                  )
                }
              />
            </div>

            <div>
              <span>
                <Sparkles
                  size={18}
                />
              </span>

              <div>
                <strong>
                  Interface animations
                </strong>

                <small>
                  Enable floating and hover
                  effects
                </small>
              </div>

              <Toggle
                checked={
                  settings.appearance
                    .animations
                }
                label="Toggle animations"
                onChange={(value) =>
                  updateAppearance(
                    "animations",
                    value,
                  )
                }
              />
            </div>
          </div>
        </article>

        <article className="settings-card settings-card--notifications">
          <header>
            <span>
              <Bell
                size={21}
              />
            </span>

            <div>
              <small>
                Notifications
              </small>

              <h2>
                Stay informed
              </h2>

              <p>
                Decide where and when SmartTap
                alerts you.
              </p>
            </div>
          </header>

          <div className="settings-channel-grid">
            {[
              {
                key: "email",
                label: "Email",
                icon: Mail,
              },
              {
                key: "browser",
                label: "Browser",
                icon: Globe2,
              },
              {
                key: "whatsapp",
                label: "WhatsApp",
                icon: Phone,
              },
            ].map(
              ({
                key,
                label,
                icon: Icon,
              }) => (
                <button
                  key={key}
                  type="button"
                  className={
                    settings.notifications[
                      key as keyof SettingsState["notifications"]
                    ]
                      ? "settings-channel settings-channel--active"
                      : "settings-channel"
                  }
                  onClick={() =>
                    updateNotification(
                      key as keyof SettingsState["notifications"],
                      !settings.notifications[
                        key as keyof SettingsState["notifications"]
                      ],
                    )
                  }
                >
                  <Icon
                    size={20}
                  />

                  <strong>
                    {label}
                  </strong>

                  <i>
                    {settings.notifications[
                      key as keyof SettingsState["notifications"]
                    ] && (
                      <Check
                        size={14}
                      />
                    )}
                  </i>
                </button>
              ),
            )}
          </div>

          <div className="settings-option-list">
            {[
              ["leads", "Lead activity", "New leads and status changes"],
              ["customers", "Customer updates", "Relationship and follow-up activity"],
              ["meetings", "Meeting reminders", "Upcoming scheduled meetings"],
              ["reports", "Report updates", "Generated and scheduled reports"],
              ["security", "Security alerts", "Login and account protection"],
            ].map(
              ([key, label, text]) => (
                <div key={key}>
                  <span>
                    <Bell
                      size={18}
                    />
                  </span>

                  <div>
                    <strong>
                      {label}
                    </strong>

                    <small>
                      {text}
                    </small>
                  </div>

                  <Toggle
                    checked={
                      settings.notifications[
                        key as keyof SettingsState["notifications"]
                      ]
                    }
                    label={`Toggle ${label}`}
                    onChange={(value) =>
                      updateNotification(
                        key as keyof SettingsState["notifications"],
                        value,
                      )
                    }
                  />
                </div>
              ),
            )}
          </div>
        </article>

        <article className="settings-card settings-card--aigo">
          <header>
            <span>
              <Bot
                size={21}
              />
            </span>

            <div>
              <small>
                AiGO preferences
              </small>

              <h2>
                Your AI copilot
              </h2>

              <p>
                Shape how AiGO responds and
                assists.
              </p>
            </div>

            <Toggle
              checked={
                settings.aigo.enabled
              }
              label="Toggle AiGO"
              onChange={(value) =>
                updateAiGO(
                  "enabled",
                  value,
                )
              }
            />
          </header>

          <label className="settings-card__select-field">
            Response style
            <select
              value={
                settings.aigo.tone
              }
              onChange={(event) =>
                updateAiGO(
                  "tone",
                  event.target
                    .value as AiTone,
                )
              }
              disabled={
                !settings.aigo.enabled
              }
            >
              <option value="professional">
                Professional
              </option>
              <option value="friendly">
                Friendly
              </option>
              <option value="concise">
                Concise
              </option>
              <option value="creative">
                Creative
              </option>
            </select>
          </label>

          <label className="settings-card__select-field">
            AiGO language
            <select
              value={
                settings.aigo.language
              }
              onChange={(event) =>
                updateAiGO(
                  "language",
                  event.target.value,
                )
              }
              disabled={
                !settings.aigo.enabled
              }
            >
              <option>
                English
              </option>
              <option>
                Tamil
              </option>
              <option>
                Hindi
              </option>
            </select>
          </label>

          <div className="settings-option-list">
            {[
              ["suggestions", "Smart suggestions", "Recommended next actions"],
              ["analytics", "Analytics intelligence", "Use workspace data for insights"],
              ["autoSummary", "Automatic summaries", "Create concise activity summaries"],
            ].map(
              ([key, label, text]) => (
                <div key={key}>
                  <span>
                    <WandSparkles
                      size={18}
                    />
                  </span>

                  <div>
                    <strong>
                      {label}
                    </strong>

                    <small>
                      {text}
                    </small>
                  </div>

                  <Toggle
                    checked={
                      Boolean(
                        settings.aigo[
                          key as keyof SettingsState["aigo"]
                        ],
                      )
                    }
                    label={`Toggle ${label}`}
                    onChange={(value) =>
                      updateAiGO(
                        key as keyof SettingsState["aigo"],
                        value as never,
                      )
                    }
                  />
                </div>
              ),
            )}
          </div>
        </article>

        <article className="settings-card settings-card--security">
          <header>
            <span>
              <ShieldCheck
                size={21}
              />
            </span>

            <div>
              <small>
                Security center
              </small>

              <h2>
                Protect your account
              </h2>

              <p>
                Password, 2FA and active session
                controls.
              </p>
            </div>
          </header>

          <div className="settings-security-score">
            <div
              style={{
                background: `conic-gradient(#22c55e 0 ${securityScore}%, #e7f7ed ${securityScore}% 100%)`,
              }}
            >
              <strong>
                {securityScore}
                <small>
                  %
                </small>
              </strong>
            </div>

            <span>
              <small>
                Security health
              </small>

              <strong>
                {securityScore >= 90
                  ? "Excellent protection"
                  : "Improve your protection"}
              </strong>
            </span>
          </div>

          <button
            type="button"
            className="settings-card__action"
            onClick={() =>
              setShowPasswordModal(
                true,
              )
            }
          >
            <span>
              <KeyRound
                size={18}
              />
            </span>

            <div>
              <strong>
                Change password
              </strong>

              <small>
                Update your account password
              </small>
            </div>

            <ChevronRight
              size={18}
            />
          </button>

          <div className="settings-option-list">
            <div>
              <span>
                <LockKeyhole
                  size={18}
                />
              </span>

              <div>
                <strong>
                  Two-factor authentication
                </strong>

                <small>
                  Add an extra verification step
                </small>
              </div>

              <Toggle
                checked={
                  settings.security
                    .twoFactor
                }
                label="Toggle two-factor authentication"
                onChange={(value) => {
                  updateSecurity(
                    "twoFactor",
                    value,
                  );

                  toast.success(
                    value
                      ? "Two-factor authentication enabled."
                      : "Two-factor authentication disabled.",
                  );
                }}
              />
            </div>

            <div>
              <span>
                <Bell
                  size={18}
                />
              </span>

              <div>
                <strong>
                  Login alerts
                </strong>

                <small>
                  Notify me about new logins
                </small>
              </div>

              <Toggle
                checked={
                  settings.security
                    .loginAlerts
                }
                label="Toggle login alerts"
                onChange={(value) =>
                  updateSecurity(
                    "loginAlerts",
                    value,
                  )
                }
              />
            </div>
          </div>

          <label className="settings-card__select-field">
            Automatic session timeout
            <select
              value={
                settings.security
                  .sessionTimeout
              }
              onChange={(event) =>
                updateSecurity(
                  "sessionTimeout",
                  event.target.value,
                )
              }
            >
              <option value="15">
                15 minutes
              </option>
              <option value="30">
                30 minutes
              </option>
              <option value="60">
                1 hour
              </option>
              <option value="240">
                4 hours
              </option>
            </select>
          </label>
        </article>
      </section>

      <section className="settings-page__wide-grid">
        <article className="settings-wide-card settings-wide-card--sessions">
          <header>
            <div>
              <span>
                <Laptop2
                  size={17}
                />
                Active sessions
              </span>

              <h2>
                Where you’re signed in
              </h2>

              <p>
                Review and revoke devices that
                have access to your workspace.
              </p>
            </div>
          </header>

          <div className="settings-session-list">
            {sessions.map(
              (session) => (
                <article
                  key={session.id}
                >
                  <span>
                    {session.device.includes(
                      "Phone",
                    ) ? (
                      <Smartphone
                        size={21}
                      />
                    ) : (
                      <Laptop2
                        size={21}
                      />
                    )}
                  </span>

                  <div>
                    <strong>
                      {session.device}
                    </strong>

                    <small>
                      {session.browser} •{" "}
                      {session.location}
                    </small>
                  </div>

                  <time>
                    {session.lastActive}
                  </time>

                  {session.current ? (
                    <b>
                      Current
                    </b>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        revokeSession(
                          session.id,
                        )
                      }
                    >
                      <LogOut
                        size={16}
                      />
                      Revoke
                    </button>
                  )}
                </article>
              ),
            )}
          </div>
        </article>

        <article className="settings-wide-card settings-wide-card--billing">
          <header>
            <div>
              <span>
                <CreditCard
                  size={17}
                />
                Billing
              </span>

              <h2>
                SmartTap Business
              </h2>

              <p>
                Premium tools for growing teams
                and intelligent customer
                relationships.
              </p>
            </div>

            <b>
              Active
            </b>
          </header>

          <div className="settings-billing-price">
            <strong>
              ₹2,499
            </strong>

            <span>
              /month
            </span>
          </div>

          <ul>
            <li>
              <Check
                size={15}
              />
              Unlimited smart cards
            </li>

            <li>
              <Check
                size={15}
              />
              CRM and reports
            </li>

            <li>
              <Check
                size={15}
              />
              AiGO business copilot
            </li>
          </ul>

          <button
            type="button"
            onClick={() =>
              toast.success(
                "Billing portal opened.",
              )
            }
          >
            Manage subscription
            <ChevronRight
              size={17}
            />
          </button>
        </article>

        <article className="settings-wide-card settings-wide-card--data">
          <header>
            <div>
              <span>
                <Database
                  size={17}
                />
                Data & privacy
              </span>

              <h2>
                Own your information
              </h2>

              <p>
                Export a copy of your SmartTap
                preferences and workspace data.
              </p>
            </div>
          </header>

          <div className="settings-data-actions">
            <button
              type="button"
              onClick={() => {
                downloadJson(
                  {
                    settings,
                    exportedAt:
                      new Date().toISOString(),
                  },
                  "smarttap-settings-export.json",
                );

                toast.success(
                  "Settings export downloaded.",
                );
              }}
            >
              <span>
                <CloudDownload
                  size={20}
                />
              </span>

              <div>
                <strong>
                  Export settings
                </strong>

                <small>
                  Download JSON backup
                </small>
              </div>

              <ChevronRight
                size={18}
              />
            </button>

            <button
              type="button"
              onClick={() =>
                toast.success(
                  "Full workspace export requested.",
                )
              }
            >
              <span>
                <Database
                  size={20}
                />
              </span>

              <div>
                <strong>
                  Export workspace
                </strong>

                <small>
                  Request complete data archive
                </small>
              </div>

              <ChevronRight
                size={18}
              />
            </button>
          </div>
        </article>
      </section>

      <section className="settings-page__danger-zone">
        <div>
          <span>
            <AlertTriangle
              size={21}
            />
          </span>

          <div>
            <small>
              Danger zone
            </small>

            <h2>
              Reset or delete workspace
            </h2>

            <p>
              These actions can change or remove
              workspace information. Continue
              carefully.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() =>
              setShowResetModal(
                true,
              )
            }
          >
            <RefreshCw
              size={17}
            />
            Reset settings
          </button>

          <button
            type="button"
            className="settings-page__delete-button"
            onClick={() =>
              setShowDeleteModal(
                true,
              )
            }
          >
            <Trash2
              size={17}
            />
            Delete workspace
          </button>
        </div>
      </section>

      {showPasswordModal && (
        <div className="settings-modal-backdrop">
          <section className="settings-modal">
            <header>
              <span>
                <KeyRound
                  size={22}
                />
              </span>

              <div>
                <small>
                  Account security
                </small>

                <h2>
                  Change password
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowPasswordModal(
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
                changePassword
              }
            >
              {[
                ["current", "Current password"],
                ["next", "New password"],
                ["confirm", "Confirm new password"],
              ].map(
                ([key, label]) => (
                  <label
                    key={key}
                  >
                    {label}

                    <div className="settings-password-field">
                      <input
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        value={
                          passwords[
                            key as keyof typeof passwords
                          ]
                        }
                        onChange={(event) =>
                          setPasswords(
                            (current) => ({
                              ...current,
                              [key]:
                                event.target.value,
                            }),
                          )
                        }
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            (current) =>
                              !current,
                          )
                        }
                      >
                        {showPassword ? (
                          <EyeOff
                            size={17}
                          />
                        ) : (
                          <Eye
                            size={17}
                          />
                        )}
                      </button>
                    </div>
                  </label>
                ),
              )}

              <footer>
                <button
                  type="button"
                  className="settings-page__modal-secondary"
                  onClick={() =>
                    setShowPasswordModal(
                      false,
                    )
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="settings-page__primary-button"
                >
                  Update password
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {showResetModal && (
        <div className="settings-modal-backdrop">
          <section className="settings-modal settings-modal--small">
            <header>
              <span>
                <RefreshCw
                  size={22}
                />
              </span>

              <div>
                <small>
                  Restore defaults
                </small>

                <h2>
                  Reset all settings?
                </h2>

                <p>
                  Your profile, appearance and
                  preference settings will return
                  to their defaults.
                </p>
              </div>
            </header>

            <footer>
              <button
                type="button"
                className="settings-page__modal-secondary"
                onClick={() =>
                  setShowResetModal(
                    false,
                  )
                }
              >
                Keep settings
              </button>

              <button
                type="button"
                className="settings-page__primary-button"
                onClick={
                  resetSettings
                }
              >
                Reset settings
              </button>
            </footer>
          </section>
        </div>
      )}

      {showDeleteModal && (
        <div className="settings-modal-backdrop">
          <section className="settings-modal settings-modal--small settings-modal--danger">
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
                  Delete workspace?
                </h2>

                <p>
                  Type DELETE to confirm the
                  workspace deletion request.
                </p>
              </div>
            </header>

            <div className="settings-modal__body">
              <label>
                Confirmation
                <input
                  value={
                    deleteText
                  }
                  placeholder="Type DELETE"
                  onChange={(event) =>
                    setDeleteText(
                      event.target.value,
                    )
                  }
                />
              </label>
            </div>

            <footer>
              <button
                type="button"
                className="settings-page__modal-secondary"
                onClick={() =>
                  setShowDeleteModal(
                    false,
                  )
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="settings-page__danger-button"
                onClick={
                  deleteWorkspace
                }
              >
                <Trash2
                  size={17}
                />
                Delete workspace
              </button>
            </footer>
          </section>
        </div>
      )}

      <button
        type="button"
        className="settings-page__help"
        onClick={() =>
          toast.success(
            "SmartTap support is ready to help.",
          )
        }
      >
        <CircleHelp
          size={19}
        />
        Need help?
      </button>
    </div>
  );
}