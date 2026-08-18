import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Download,
  ExternalLink,
  Filter,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { SmartSelect } from "../../components/ui/SmartSelect";

import {
  createLead,
  deleteLead,
  getLeads,
  updateLead as updateBackendLead,
  type BackendLead,
} from "../../services/api/leadApi";

import {
  getMySmartTapCards,
} from "../../services/api/cardApi";

import "./LeadsPage.css";

type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal"
  | "won"
  | "lost";

type LeadSource =
  | "public-card"
  | "qr"
  | "nfc"
  | "website"
  | "manual";

type LeadPriority =
  | "low"
  | "medium"
  | "high";

type LeadActivity = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
};

type LeadNote = {
  id: string;
  content: string;
  createdAt: string;
};

type Lead = {
  id: string;
  cardId: string;
  cardOwner: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  interestedService: string;
  message: string;
  status: LeadStatus;
  source: LeadSource;
  priority: LeadPriority;
  estimatedValue: number;
  createdAt: string;
  updatedAt: string;
  activities: LeadActivity[];
  notes: LeadNote[];
};

type StatusFilter =
  | "all"
  | LeadStatus;

type SourceFilter =
  | "all"
  | LeadSource;

type SortOption =
  | "newest"
  | "oldest"
  | "value-high"
  | "name";

const STATUS_OPTIONS: Array<{
  value: StatusFilter;
  label: string;
}> = [
  {
    value: "all",
    label: "All leads",
  },
  {
    value: "new",
    label: "New",
  },
  {
    value: "contacted",
    label: "Contacted",
  },
  {
    value: "qualified",
    label: "Qualified",
  },
  {
    value: "proposal",
    label: "Proposal",
  },
  {
    value: "won",
    label: "Won",
  },
  {
    value: "lost",
    label: "Lost",
  },
];

const SOURCE_OPTIONS: Array<{
  value: SourceFilter;
  label: string;
}> = [
  {
    value: "all",
    label: "All sources",
  },
  {
    value: "public-card",
    label: "Public card",
  },
  {
    value: "qr",
    label: "QR scan",
  },
  {
    value: "nfc",
    label: "NFC tap",
  },
  {
    value: "website",
    label: "Website",
  },
  {
    value: "manual",
    label: "Manual",
  },
];

const SORT_OPTIONS: Array<{
  value: SortOption;
  label: string;
}> = [
  {
    value: "newest",
    label: "Newest first",
  },
  {
    value: "oldest",
    label: "Oldest first",
  },
  {
    value: "value-high",
    label: "Highest value",
  },
  {
    value: "name",
    label: "Name A–Z",
  },
];

function normalizeLead(
  value: Partial<Lead>,
): Lead {
  const now =
    new Date().toISOString();

  const name =
    value.name?.trim() ||
    "Unnamed Lead";

  const createdAt =
    value.createdAt || now;

  return {
    id:
      value.id ||
      `lead-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
    cardId:
      value.cardId || "",
    cardOwner:
      value.cardOwner || "",
    name,
    email:
      value.email || "",
    phone:
      value.phone || "",
    company:
      value.company || "",
    interestedService:
      value.interestedService || "",
    message:
      value.message || "",
    status:
      value.status || "new",
    source:
      value.source || "public-card",
    priority:
      value.priority || "medium",
    estimatedValue:
      Number.isFinite(
        value.estimatedValue,
      )
        ? Number(
            value.estimatedValue,
          )
        : 0,
    createdAt,
    updatedAt:
      value.updatedAt ||
      createdAt,
    activities:
      Array.isArray(
        value.activities,
      )
        ? value.activities
        : [
            {
              id: `activity-${Date.now()}`,
              title: "Lead captured",
              description:
                "Lead details were submitted through SmartTap.",
              createdAt,
            },
          ],
    notes:
      Array.isArray(value.notes)
        ? value.notes
        : [],
  };
}

function normalizeBackendStatus(
  status?: string | null,
): LeadStatus {
  const value = (status || "new").trim().toLowerCase();

  if (
    value === "contacted" ||
    value === "qualified" ||
    value === "proposal" ||
    value === "won" ||
    value === "lost"
  ) {
    return value;
  }

  return "new";
}

function mapBackendLead(
  backendLead: BackendLead,
): Lead {
  return normalizeLead({
    id: String(backendLead.id),
    cardId: String(backendLead.card_id),
    cardOwner: "",
    name: backendLead.full_name,
    email: backendLead.email || "",
    phone: backendLead.phone || "",
    company: backendLead.company || "",
    interestedService: "",
    message: backendLead.message || "",
    status: normalizeBackendStatus(backendLead.status),
    source: "manual",
    priority: "medium",
    estimatedValue: 0,
    createdAt: backendLead.created_at,
    updatedAt: backendLead.created_at,
    activities: [
      {
        id: `activity-${backendLead.id}-created`,
        title: "Lead captured",
        description: "Lead details were loaded from the SmartTap backend.",
        createdAt: backendLead.created_at,
      },
    ],
    notes: [],
  });
}

function formatDate(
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

function formatCurrency(
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
      notation:
        value >= 100000
          ? "compact"
          : "standard",
    },
  ).format(value);
}

function getInitials(
  name: string,
): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) =>
      word.charAt(0).toUpperCase(),
    )
    .join("");

  return initials || "LD";
}

function getStatusLabel(
  status: LeadStatus,
): string {
  if (status === "new") {
    return "New";
  }

  if (status === "contacted") {
    return "Contacted";
  }

  if (status === "qualified") {
    return "Qualified";
  }

  if (status === "proposal") {
    return "Proposal";
  }

  if (status === "won") {
    return "Won";
  }

  return "Lost";
}

function getSourceLabel(
  source: LeadSource,
): string {
  if (
    source === "public-card"
  ) {
    return "Public card";
  }

  if (source === "qr") {
    return "QR scan";
  }

  if (source === "nfc") {
    return "NFC tap";
  }

  if (source === "website") {
    return "Website";
  }

  return "Manual";
}

function exportLeadsToCsv(
  leads: Lead[],
): void {
  const header = [
    "Name",
    "Email",
    "Phone",
    "Company",
    "Interested Service",
    "Status",
    "Source",
    "Priority",
    "Estimated Value",
    "Created At",
    "Message",
  ];

  const rows = leads.map(
    (lead) => [
      lead.name,
      lead.email,
      lead.phone,
      lead.company,
      lead.interestedService,
      getStatusLabel(
        lead.status,
      ),
      getSourceLabel(
        lead.source,
      ),
      lead.priority,
      String(
        lead.estimatedValue,
      ),
      lead.createdAt,
      lead.message,
    ],
  );

  const csvContent = [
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

  const blob = new Blob(
    [csvContent],
    {
      type: "text/csv;charset=utf-8",
    },
  );

  const objectUrl =
    URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

  anchor.href = objectUrl;
  anchor.download =
    "smarttap-leads.csv";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(
    objectUrl,
  );
}

export function LeadsPage() {
  const drawerRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  const [leads, setLeads] =
    useState<Lead[]>([]);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [sourceFilter, setSourceFilter] =
    useState<SourceFilter>("all");

  const [sortOption, setSortOption] =
    useState<SortOption>("newest");

  const [selectedLeadId, setSelectedLeadId] =
    useState<string | null>(null);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [noteText, setNoteText] =
    useState("");

  const [showNewLeadForm, setShowNewLeadForm] =
    useState(false);

  const [newLeadName, setNewLeadName] =
    useState("");

  const [newLeadEmail, setNewLeadEmail] =
    useState("");

  const [newLeadPhone, setNewLeadPhone] =
    useState("");

  const [newLeadCompany, setNewLeadCompany] =
    useState("");

  const [newLeadMessage, setNewLeadMessage] =
    useState("");

  const loadLeads = async ({
    showRefreshState = false,
  }: {
    showRefreshState?: boolean;
  } = {}) => {
    if (showRefreshState) {
      setIsRefreshing(true);
    }

    try {
      const backendLeads = await getLeads();
      setLeads(backendLeads.map(mapBackendLead));
    } catch (error) {
      console.error("Unable to load leads:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load leads.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadLeads();

    const syncLeads = () => {
      void loadLeads();
    };

    window.addEventListener(
      "storage",
      syncLeads,
    );

    window.addEventListener(
      "focus",
      syncLeads,
    );

    return () => {
      window.removeEventListener(
        "storage",
        syncLeads,
      );

      window.removeEventListener(
        "focus",
        syncLeads,
      );
    };
  }, []);

  const selectedLead =
    useMemo(
      () =>
        leads.find(
          (lead) =>
            lead.id ===
            selectedLeadId,
        ) ?? null,
      [leads, selectedLeadId],
    );

  const filteredLeads =
    useMemo(() => {
      const normalizedSearch =
        searchQuery
          .trim()
          .toLowerCase();

      const nextLeads =
        leads.filter(
          (lead) => {
            const matchesStatus =
              statusFilter ===
                "all" ||
              lead.status ===
                statusFilter;

            const matchesSource =
              sourceFilter ===
                "all" ||
              lead.source ===
                sourceFilter;

            const searchableText =
              [
                lead.name,
                lead.email,
                lead.phone,
                lead.company,
                lead.interestedService,
                lead.message,
                lead.cardOwner,
              ]
                .join(" ")
                .toLowerCase();

            const matchesSearch =
              !normalizedSearch ||
              searchableText.includes(
                normalizedSearch,
              );

            return (
              matchesStatus &&
              matchesSource &&
              matchesSearch
            );
          },
        );

      return [...nextLeads].sort(
        (firstLead, secondLead) => {
          if (
            sortOption ===
            "oldest"
          ) {
            return (
              new Date(
                firstLead.createdAt,
              ).getTime() -
              new Date(
                secondLead.createdAt,
              ).getTime()
            );
          }

          if (
            sortOption ===
            "value-high"
          ) {
            return (
              secondLead.estimatedValue -
              firstLead.estimatedValue
            );
          }

          if (
            sortOption ===
            "name"
          ) {
            return firstLead.name.localeCompare(
              secondLead.name,
            );
          }

          return (
            new Date(
              secondLead.createdAt,
            ).getTime() -
            new Date(
              firstLead.createdAt,
            ).getTime()
          );
        },
      );
    }, [
      leads,
      searchQuery,
      sourceFilter,
      sortOption,
      statusFilter,
    ]);

  const summary =
    useMemo(() => {
      return {
        total: leads.length,
        new: leads.filter(
          (lead) =>
            lead.status === "new",
        ).length,
        qualified:
          leads.filter(
            (lead) =>
              lead.status ===
              "qualified",
          ).length,
        converted:
          leads.filter(
            (lead) =>
              lead.status === "won",
          ).length,
        value: leads
          .filter(
            (lead) =>
              lead.status !==
              "lost",
          )
          .reduce(
            (total, lead) =>
              total +
              lead.estimatedValue,
            0,
          ),
      };
    }, [leads]);

  const updateLeadLocal = (
    leadId: string,
    updater: (lead: Lead) => Lead,
  ) => {
    setLeads((currentLeads) =>
      currentLeads.map((lead) =>
        lead.id === leadId ? updater(lead) : lead,
      ),
    );
  };

  const handleStatusChange = async (
    lead: Lead,
    status: LeadStatus,
  ) => {
    const leadId = Number(lead.id);

    if (!Number.isInteger(leadId)) {
      toast.error("Invalid backend lead id.");
      return;
    }

    try {
      const updated = await updateBackendLead(
        leadId,
        { status: getStatusLabel(status) },
      );

      const now = new Date().toISOString();

      updateLeadLocal(
        lead.id,
        (currentLead) => ({
          ...currentLead,
          status: normalizeBackendStatus(updated.status),
          updatedAt: now,
          activities: [
            {
              id: `activity-${Date.now()}`,
              title: `Status changed to ${getStatusLabel(status)}`,
              description:
                "Lead status was updated in the SmartTap backend.",
              createdAt: now,
            },
            ...currentLead.activities,
          ],
        }),
      );

      toast.success(`Lead moved to ${getStatusLabel(status)}.`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update lead status.",
      );
    }
  };

  const handlePriorityChange = (
    lead: Lead,
    priority: LeadPriority,
  ) => {
    updateLeadLocal(
      lead.id,
      (currentLead) => ({
        ...currentLead,
        priority,
        updatedAt:
          new Date().toISOString(),
      }),
    );

    toast.success(
      "Lead priority updated.",
    );
  };

  const handleAddNote = () => {
    if (
      !selectedLead ||
      !noteText.trim()
    ) {
      return;
    }

    const now =
      new Date().toISOString();

    updateLeadLocal(
      selectedLead.id,
      (currentLead) => ({
        ...currentLead,
        updatedAt: now,
        notes: [
          {
            id: `note-${Date.now()}`,
            content:
              noteText.trim(),
            createdAt: now,
          },
          ...currentLead.notes,
        ],
        activities: [
          {
            id: `activity-${Date.now()}`,
            title: "Note added",
            description:
              noteText.trim(),
            createdAt: now,
          },
          ...currentLead.activities,
        ],
      }),
    );

    setNoteText("");

    toast.success(
      "Lead note added.",
    );
  };

  const handleDeleteLead = async (
    lead: Lead,
  ) => {
    const shouldDelete = window.confirm(
      `Delete "${lead.name}" permanently?`,
    );

    if (!shouldDelete) return;

    const leadId = Number(lead.id);

    if (!Number.isInteger(leadId)) {
      toast.error("Invalid backend lead id.");
      return;
    }

    try {
      await deleteLead(leadId);

      setLeads((currentLeads) =>
        currentLeads.filter(
          (currentLead) => currentLead.id !== lead.id,
        ),
      );

      if (selectedLeadId === lead.id) {
        setSelectedLeadId(null);
      }

      toast.success("Lead deleted from backend.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete lead.",
      );
    }
  };

  const handleCreateLead = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!newLeadName.trim()) {
      toast.error("Lead name is required.");
      return;
    }

    if (!newLeadEmail.trim()) {
      toast.error("Lead email is required.");
      return;
    }

    if (!newLeadPhone.trim()) {
      toast.error("Lead phone is required.");
      return;
    }

    try {
      const cards = await getMySmartTapCards();
      const activeCard = cards.find((card) => card.is_active);

      if (!activeCard) {
        toast.error("Create or activate a SmartTap card first.");
        return;
      }

      await createLead({
        card_id: activeCard.id,
        name: newLeadName.trim(),
        email: newLeadEmail.trim(),
        phone: newLeadPhone.trim(),
        company: newLeadCompany.trim() || undefined,
        message: newLeadMessage.trim() || undefined,
      });

      setNewLeadName("");
      setNewLeadEmail("");
      setNewLeadPhone("");
      setNewLeadCompany("");
      setNewLeadMessage("");
      setShowNewLeadForm(false);

      await loadLeads();

      toast.success("Lead saved to backend successfully.");
    } catch (error) {
      console.error("Lead creation failed:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create lead.",
      );
    }
  };

  return (
    <div className="dashboard-page leads-page">
      <header className="dashboard-page__header leads-page__header">
        <div className="dashboard-page__heading">
          <span className="dashboard-page__eyebrow">
            <Sparkles
              size={15}
              aria-hidden="true"
            />
            Lead intelligence center
          </span>

          <h1 className="dashboard-page__title">
            SmartTap Leads
          </h1>

          <p className="dashboard-page__description">
            Capture, qualify and convert every
            opportunity created through your
            SmartTap digital identity.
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
                    ? "leads-page__refresh-icon leads-page__refresh-icon--active"
                    : "leads-page__refresh-icon"
                }
                aria-hidden="true"
              />
            }
            disabled={isRefreshing}
            onClick={() => {
              void loadLeads({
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
              leads.length === 0
            }
            onClick={() => {
              exportLeadsToCsv(
                filteredLeads,
              );
              toast.success(
                "Lead CSV exported.",
              );
            }}
          >
            Export CSV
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
            onClick={() =>
              setShowNewLeadForm(
                true,
              )
            }
          >
            Add lead
          </SmartButton>
        </div>
      </header>

      <section className="leads-page__summary-grid">
        <article className="leads-page__summary-card leads-page__summary-card--violet">
          <span>
            <UsersRound
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Total leads
            </small>
            <strong>
              {summary.total}
            </strong>
            <p>
              All captured opportunities
            </p>
          </div>
        </article>

        <article className="leads-page__summary-card leads-page__summary-card--blue">
          <span>
            <Sparkles
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              New leads
            </small>
            <strong>
              {summary.new}
            </strong>
            <p>
              Awaiting first contact
            </p>
          </div>
        </article>

        <article className="leads-page__summary-card leads-page__summary-card--green">
          <span>
            <BadgeCheck
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Qualified
            </small>
            <strong>
              {summary.qualified}
            </strong>
            <p>
              Strong sales opportunities
            </p>
          </div>
        </article>

        <article className="leads-page__summary-card leads-page__summary-card--orange">
          <span>
            <UserCheck
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Converted
            </small>
            <strong>
              {summary.converted}
            </strong>
            <p>
              Leads moved to won
            </p>
          </div>
        </article>

        <article className="leads-page__summary-card leads-page__summary-card--gold">
          <span>
            <CircleDollarSign
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Pipeline value
            </small>
            <strong>
              {formatCurrency(
                summary.value,
              )}
            </strong>
            <p>
              Estimated active value
            </p>
          </div>
        </article>
      </section>

      <section className="leads-page__toolbar dashboard-surface">
        <div className="leads-page__search">
          <Search
            size={20}
            aria-hidden="true"
          />

          <input
            type="search"
            placeholder="Search lead, company, phone or message..."
            aria-label="Search leads"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(
                event.target.value,
              )
            }
          />

          {searchQuery && (
            <button
              type="button"
              aria-label="Clear lead search"
              onClick={() =>
                setSearchQuery("")
              }
            >
              <X
                size={18}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <SmartSelect
          ariaLabel="Filter leads by status"
          value={statusFilter}
          leftIcon={
            <Filter
              size={18}
              aria-hidden="true"
            />
          }
          options={STATUS_OPTIONS.map(
            (option) => ({
              value:
                option.value,
              label:
                option.label,
              description:
                option.value ===
                "all"
                  ? "View every lead"
                  : `View ${option.label.toLowerCase()} leads`,
            }),
          )}
          onChange={(value) =>
            setStatusFilter(
              value as StatusFilter,
            )
          }
        />

        <SmartSelect
          ariaLabel="Filter leads by source"
          value={sourceFilter}
          options={SOURCE_OPTIONS.map(
            (option) => ({
              value:
                option.value,
              label:
                option.label,
            }),
          )}
          onChange={(value) =>
            setSourceFilter(
              value as SourceFilter,
            )
          }
        />

        <SmartSelect
          ariaLabel="Sort leads"
          value={sortOption}
          options={SORT_OPTIONS.map(
            (option) => ({
              value:
                option.value,
              label:
                option.label,
            }),
          )}
          onChange={(value) =>
            setSortOption(
              value as SortOption,
            )
          }
        />

        <div className="leads-page__result-count">
          <strong>
            {filteredLeads.length}
          </strong>
          <span>
            {filteredLeads.length ===
            1
              ? "lead"
              : "leads"}
          </span>
        </div>
      </section>

      {filteredLeads.length === 0 ? (
        <section className="leads-page__empty dashboard-surface">
          <div className="leads-page__empty-visual">
            <span>
              <UserRound
                size={30}
                aria-hidden="true"
              />
            </span>
            <i />
            <i />
            <i />
          </div>

          <span>
            No leads yet
          </span>

          <h2>
            Share your SmartTap card and start
            building valuable relationships
          </h2>

          <p>
            Public card submissions will appear
            here automatically. You can also add
            a lead manually.
          </p>

          <SmartButton
            type="button"
            size="lg"
            variant="arrow"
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
            onClick={() =>
              setShowNewLeadForm(
                true,
              )
            }
          >
            Add first lead
          </SmartButton>
        </section>
      ) : (
        <section className="leads-page__grid">
          {filteredLeads.map(
            (lead) => (
              <article
                key={lead.id}
                className={`lead-card lead-card--${lead.priority}`}
              >
                <header className="lead-card__header">
                  <span className="lead-card__avatar">
                    {getInitials(
                      lead.name,
                    )}
                  </span>

                  <div className="lead-card__identity">
                    <h2>
                      {lead.name}
                    </h2>

                    <p>
                      {lead.company ||
                        "Independent professional"}
                    </p>

                    <span>
                      <Clock3
                        size={14}
                        aria-hidden="true"
                      />
                      {formatDate(
                        lead.createdAt,
                      )}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="lead-card__menu-button"
                    aria-label={`Open ${lead.name} lead details`}
                    onClick={() =>
                      setSelectedLeadId(
                        lead.id,
                      )
                    }
                  >
                    <MoreHorizontal
                      size={21}
                      aria-hidden="true"
                    />
                  </button>
                </header>

                <div className="lead-card__badges">
                  <span
                    className={`lead-card__status lead-card__status--${lead.status}`}
                  >
                    <i />
                    {getStatusLabel(
                      lead.status,
                    )}
                  </span>

                  <span className="lead-card__source">
                    {getSourceLabel(
                      lead.source,
                    )}
                  </span>

                  <span
                    className={`lead-card__priority lead-card__priority--${lead.priority}`}
                  >
                    <Star
                      size={14}
                      aria-hidden="true"
                    />
                    {lead.priority}
                  </span>
                </div>

                {lead.message && (
                  <p className="lead-card__message">
                    {lead.message}
                  </p>
                )}

                <div className="lead-card__contact-row">
                  {lead.phone ? (
                    <a
                      href={`tel:${lead.phone}`}
                    >
                      <Phone
                        size={17}
                        aria-hidden="true"
                      />
                      Call
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                    >
                      <Phone
                        size={17}
                        aria-hidden="true"
                      />
                      Call
                    </button>
                  )}

                  {lead.phone ? (
                    <a
                      href={`https://wa.me/${lead.phone.replace(
                        /\D/g,
                        "",
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle
                        size={17}
                        aria-hidden="true"
                      />
                      WhatsApp
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                    >
                      <MessageCircle
                        size={17}
                        aria-hidden="true"
                      />
                      WhatsApp
                    </button>
                  )}

                  {lead.email ? (
                    <a
                      href={`mailto:${lead.email}`}
                    >
                      <Mail
                        size={17}
                        aria-hidden="true"
                      />
                      Email
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                    >
                      <Mail
                        size={17}
                        aria-hidden="true"
                      />
                      Email
                    </button>
                  )}
                </div>

                <footer className="lead-card__footer">
                  <div>
                    <small>
                      Estimated value
                    </small>
                    <strong>
                      {formatCurrency(
                        lead.estimatedValue,
                      )}
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedLeadId(
                        lead.id,
                      )
                    }
                  >
                    View details
                    <ChevronRight
                      size={17}
                      aria-hidden="true"
                    />
                  </button>
                </footer>
              </article>
            ),
          )}
        </section>
      )}

      {selectedLead && (
        <div
          className="leads-page__drawer-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedLeadId(
                null,
              );
            }
          }}
        >
          <aside
            ref={drawerRef}
            className="leads-page__drawer"
            aria-label={`${selectedLead.name} lead details`}
          >
            <header className="leads-page__drawer-header">
              <div>
                <span className="leads-page__drawer-avatar">
                  {getInitials(
                    selectedLead.name,
                  )}
                </span>

                <div>
                  <small>
                    Lead profile
                  </small>
                  <h2>
                    {selectedLead.name}
                  </h2>
                  <p>
                    {selectedLead.company ||
                      "Independent professional"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close lead details"
                onClick={() =>
                  setSelectedLeadId(
                    null,
                  )
                }
              >
                <X
                  size={21}
                  aria-hidden="true"
                />
              </button>
            </header>

            <div className="leads-page__drawer-body">
              <section className="leads-page__drawer-actions">
                {selectedLead.phone && (
                  <a
                    href={`tel:${selectedLead.phone}`}
                  >
                    <Phone
                      size={18}
                      aria-hidden="true"
                    />
                    Call
                  </a>
                )}

                {selectedLead.phone && (
                  <a
                    href={`https://wa.me/${selectedLead.phone.replace(
                      /\D/g,
                      "",
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle
                      size={18}
                      aria-hidden="true"
                    />
                    WhatsApp
                  </a>
                )}

                {selectedLead.email && (
                  <a
                    href={`mailto:${selectedLead.email}`}
                  >
                    <Mail
                      size={18}
                      aria-hidden="true"
                    />
                    Email
                  </a>
                )}

                <button
                  type="button"
                  onClick={() =>
                    toast(
                      "Meeting scheduler will connect to the production calendar service.",
                    )
                  }
                >
                  <CalendarDays
                    size={18}
                    aria-hidden="true"
                  />
                  Meeting
                </button>
              </section>

              <section className="leads-page__drawer-section">
                <div className="leads-page__drawer-section-heading">
                  <div>
                    <small>
                      Lead qualification
                    </small>
                    <h3>
                      Status and priority
                    </h3>
                  </div>
                </div>

                <div className="leads-page__drawer-select-grid">
                  <label>
                    Status
                    <select
                      value={
                        selectedLead.status
                      }
                      onChange={(event) => {
                        void handleStatusChange(
                          selectedLead,
                          event.target.value as LeadStatus,
                        );
                      }}
                    >
                      {STATUS_OPTIONS.filter(
                        (option) =>
                          option.value !==
                          "all",
                      ).map(
                        (option) => (
                          <option
                            key={
                              option.value
                            }
                            value={
                              option.value
                            }
                          >
                            {option.label}
                          </option>
                        ),
                      )}
                    </select>
                  </label>

                  <label>
                    Priority
                    <select
                      value={
                        selectedLead.priority
                      }
                      onChange={(event) =>
                        handlePriorityChange(
                          selectedLead,
                          event.target
                            .value as LeadPriority,
                        )
                      }
                    >
                      <option value="low">
                        Low
                      </option>
                      <option value="medium">
                        Medium
                      </option>
                      <option value="high">
                        High
                      </option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="leads-page__drawer-section">
                <div className="leads-page__drawer-section-heading">
                  <div>
                    <small>
                      Contact information
                    </small>
                    <h3>
                      Lead details
                    </h3>
                  </div>
                </div>

                <div className="leads-page__details-list">
                  <article>
                    <Mail
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>Email</small>
                      <strong>
                        {selectedLead.email ||
                          "Not provided"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <Phone
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>Phone</small>
                      <strong>
                        {selectedLead.phone ||
                          "Not provided"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <UsersRound
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>Company</small>
                      <strong>
                        {selectedLead.company ||
                          "Not provided"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <Sparkles
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>
                        Interested service
                      </small>
                      <strong>
                        {selectedLead.interestedService ||
                          "Not selected"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <UserRound
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>Source</small>
                      <strong>
                        {getSourceLabel(
                          selectedLead.source,
                        )}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <CircleDollarSign
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>
                        Estimated budget
                      </small>
                      <strong>
                        {formatCurrency(
                          selectedLead.estimatedValue,
                        )}
                      </strong>
                    </div>
                  </article>
                </div>

                {selectedLead.message && (
                  <div className="leads-page__lead-message">
                    <small>
                      Lead message
                    </small>
                    <p>
                      {selectedLead.message}
                    </p>
                  </div>
                )}
              </section>

              <section className="leads-page__drawer-section">
                <div className="leads-page__drawer-section-heading">
                  <div>
                    <small>
                      Internal notes
                    </small>
                    <h3>
                      Add a follow-up note
                    </h3>
                  </div>
                </div>

                <textarea
                  className="leads-page__note-input"
                  placeholder="Write a useful note for your team..."
                  value={noteText}
                  onChange={(event) =>
                    setNoteText(
                      event.target.value,
                    )
                  }
                />

                <SmartButton
                  type="button"
                  size="md"
                  variant="arrow"
                  fullWidth
                  disabled={
                    !noteText.trim()
                  }
                  onClick={handleAddNote}
                >
                  Save note
                </SmartButton>

                {selectedLead.notes.length >
                  0 && (
                  <div className="leads-page__notes-list">
                    {selectedLead.notes.map(
                      (note) => (
                        <article
                          key={note.id}
                        >
                          <p>
                            {note.content}
                          </p>
                          <small>
                            {formatDate(
                              note.createdAt,
                            )}
                          </small>
                        </article>
                      ),
                    )}
                  </div>
                )}
              </section>

              <section className="leads-page__drawer-section">
                <div className="leads-page__drawer-section-heading">
                  <div>
                    <small>
                      Lead journey
                    </small>
                    <h3>
                      Activity timeline
                    </h3>
                  </div>
                </div>

                <div className="leads-page__timeline">
                  {selectedLead.activities.map(
                    (activity) => (
                      <article
                        key={
                          activity.id
                        }
                      >
                        <span>
                          <CheckCircle2
                            size={15}
                            aria-hidden="true"
                          />
                        </span>

                        <div>
                          <strong>
                            {activity.title}
                          </strong>
                          <p>
                            {
                              activity.description
                            }
                          </p>
                          <small>
                            {formatDate(
                              activity.createdAt,
                            )}
                          </small>
                        </div>
                      </article>
                    ),
                  )}
                </div>
              </section>
            </div>

            <footer className="leads-page__drawer-footer">
              <button
                type="button"
                className="leads-page__delete-button"
                onClick={() => {
                  void handleDeleteLead(selectedLead);
                }}
              >
                <Trash2
                  size={18}
                  aria-hidden="true"
                />
                Delete lead
              </button>

              <SmartButton
                type="button"
                size="md"
                variant="arrow"
                rightIcon={
                  <ExternalLink
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={() =>
                  toast.success(
                    "Lead ready for conversion workflow.",
                  )
                }
              >
                Convert lead
              </SmartButton>
            </footer>
          </aside>
        </div>
      )}

      {showNewLeadForm && (
        <div
          className="leads-page__modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setShowNewLeadForm(
                false,
              );
            }
          }}
        >
          <section className="leads-page__modal">
            <header>
              <span>
                <Plus
                  size={23}
                  aria-hidden="true"
                />
              </span>

              <div>
                <small>
                  Manual lead
                </small>
                <h2>
                  Add a new opportunity
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close new lead form"
                onClick={() =>
                  setShowNewLeadForm(
                    false,
                  )
                }
              >
                <X
                  size={20}
                  aria-hidden="true"
                />
              </button>
            </header>

            <form
              onSubmit={
                handleCreateLead
              }
            >
              <label>
                Lead name
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={newLeadName}
                  onChange={(event) =>
                    setNewLeadName(
                      event.target.value,
                    )
                  }
                />
              </label>

              <div className="leads-page__modal-grid">
                <label>
                  Email
                  <input
                    type="email"
                    placeholder="lead@example.com"
                    value={newLeadEmail}
                    onChange={(event) =>
                      setNewLeadEmail(
                        event.target.value,
                      )
                    }
                  />
                </label>

                <label>
                  Phone
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={newLeadPhone}
                    onChange={(event) =>
                      setNewLeadPhone(
                        event.target.value,
                      )
                    }
                  />
                </label>
              </div>

              <label>
                Company
                <input
                  type="text"
                  placeholder="Company or organization"
                  value={newLeadCompany}
                  onChange={(event) =>
                    setNewLeadCompany(
                      event.target.value,
                    )
                  }
                />
              </label>

              <label>
                Message
                <textarea
                  placeholder="What is this lead interested in?"
                  value={newLeadMessage}
                  onChange={(event) =>
                    setNewLeadMessage(
                      event.target.value,
                    )
                  }
                />
              </label>

              <div className="leads-page__modal-actions">
                <SmartButton
                  type="button"
                  size="md"
                  variant="secondary"
                  onClick={() =>
                    setShowNewLeadForm(
                      false,
                    )
                  }
                >
                  Cancel
                </SmartButton>

                <SmartButton
                  type="submit"
                  size="md"
                  variant="arrow"
                  rightIcon={
                    <ArrowRight
                      size={18}
                      aria-hidden="true"
                    />
                  }
                >
                  Add lead
                </SmartButton>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}