import {
  Archive,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Download,
  Edit3,
  ExternalLink,
  Filter,
  HeartPulse,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Pin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tags,
  Trash2,
  UserCheck,
  UserRound,
  UsersRound,
  WandSparkles,
  X,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createPortal,
} from "react-dom";
import {
  useNavigate,
} from "react-router-dom";
import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";
import { SmartSelect } from "../../components/ui/SmartSelect";

import {
  createCustomer,
  deleteCustomer as deleteBackendCustomer,
  getCustomers,
  updateCustomer as updateBackendCustomer,
  type BackendCustomer,
} from "../../services/api/customerApi";

import {
  getMySmartTapCards,
} from "../../services/api/cardApi";

import "./CustomersPage.css";

type CustomerStatus =
  | "active"
  | "onboarding"
  | "inactive"
  | "archived";

type CustomerSource =
  | "lead"
  | "public-card"
  | "manual"
  | "referral";

type CustomerPriority =
  | "standard"
  | "priority"
  | "vip";

type CustomerHealth =
  | "healthy"
  | "attention"
  | "critical";

type CustomerActivity = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
};

type CustomerNote = {
  id: string;
  content: string;
  createdAt: string;
};

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  status: CustomerStatus;
  source: CustomerSource;
  priority: CustomerPriority;
  health: CustomerHealth;
  healthScore: number;
  assignedTo: string;
  tags: string[];
  lifetimeValue: number;
  createdAt: string;
  updatedAt: string;
  nextFollowUp: string;
  lastInteraction: string;
  notes: CustomerNote[];
  activities: CustomerActivity[];
};

type CustomerForm = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  lifetimeValue: string;
  nextFollowUp: string;
  assignedTo: string;
  tags: string;
  status: CustomerStatus;
  priority: CustomerPriority;
};

type StatusFilter =
  | "all"
  | CustomerStatus;

type SourceFilter =
  | "all"
  | CustomerSource;

type SortOption =
  | "newest"
  | "oldest"
  | "value-high"
  | "health-high"
  | "name";

const EMPTY_FORM: CustomerForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  lifetimeValue: "",
  nextFollowUp: "",
  assignedTo: "Arun N.",
  tags: "",
  status: "active",
  priority: "standard",
};

const STATUS_OPTIONS: Array<{
  value: StatusFilter;
  label: string;
}> = [
  {
    value: "all",
    label: "All customers",
  },
  {
    value: "active",
    label: "Active",
  },
  {
    value: "onboarding",
    label: "Onboarding",
  },
  {
    value: "inactive",
    label: "Inactive",
  },
  {
    value: "archived",
    label: "Archived",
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
    value: "lead",
    label: "Converted lead",
  },
  {
    value: "public-card",
    label: "Public card",
  },
  {
    value: "manual",
    label: "Manual",
  },
  {
    value: "referral",
    label: "Referral",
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
    value: "health-high",
    label: "Best health score",
  },
  {
    value: "name",
    label: "Name A–Z",
  },
];

function createId(
  prefix: string,
): string {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function calculateHealth(
  value: Partial<Customer>,
): {
  health: CustomerHealth;
  healthScore: number;
} {
  let score = 42;

  if (value.email) {
    score += 10;
  }

  if (value.phone) {
    score += 10;
  }

  if (value.company) {
    score += 8;
  }

  if (value.service) {
    score += 10;
  }

  if (
    Number(
      value.lifetimeValue,
    ) >= 50000
  ) {
    score += 10;
  }

  if (value.nextFollowUp) {
    score += 5;
  }

  if (
    value.priority === "vip"
  ) {
    score += 5;
  }

  score = Math.max(
    0,
    Math.min(100, score),
  );

  if (score >= 75) {
    return {
      health: "healthy",
      healthScore: score,
    };
  }

  if (score >= 50) {
    return {
      health: "attention",
      healthScore: score,
    };
  }

  return {
    health: "critical",
    healthScore: score,
  };
}

function normalizeCustomer(
  value: Partial<Customer>,
): Customer {
  const now =
    new Date().toISOString();

  const createdAt =
    value.createdAt || now;

  const computedHealth =
    calculateHealth(value);

  return {
    id:
      value.id ||
      createId("customer"),
    name:
      value.name?.trim() ||
      "Unnamed Customer",
    email:
      value.email || "",
    phone:
      value.phone || "",
    company:
      value.company || "",
    service:
      value.service || "",
    status:
      value.status || "active",
    source:
      value.source || "manual",
    priority:
      value.priority || "standard",
    health:
      value.health ||
      computedHealth.health,
    healthScore:
      Number.isFinite(
        value.healthScore,
      )
        ? Number(
            value.healthScore,
          )
        : computedHealth.healthScore,
    assignedTo:
      value.assignedTo ||
      "Arun N.",
    tags:
      Array.isArray(value.tags)
        ? value.tags
        : [],
    lifetimeValue:
      Number.isFinite(
        value.lifetimeValue,
      )
        ? Number(
            value.lifetimeValue,
          )
        : 0,
    createdAt,
    updatedAt:
      value.updatedAt ||
      createdAt,
    nextFollowUp:
      value.nextFollowUp || "",
    lastInteraction:
      value.lastInteraction ||
      value.updatedAt ||
      createdAt,
    notes:
      Array.isArray(value.notes)
        ? value.notes
        : [],
    activities:
      Array.isArray(
        value.activities,
      ) &&
      value.activities.length > 0
        ? value.activities
        : [
            {
              id: createId(
                "activity",
              ),
              title:
                "Customer created",
              description:
                "Customer profile was created in SmartTap.",
              createdAt,
            },
          ],
  };
}

function normalizeBackendCustomerStatus(
  status?: string | null,
): CustomerStatus {
  const value = (status || "active")
    .trim()
    .toLowerCase();

  if (value === "onboarding") {
    return "onboarding";
  }

  if (value === "inactive") {
    return "inactive";
  }

  if (value === "archived") {
    return "archived";
  }

  return "active";
}

function normalizeBackendCustomerSource(
  source?: string | null,
): CustomerSource {
  const value = (source || "manual")
    .trim()
    .toLowerCase();

  if (value === "lead" || value === "converted lead") {
    return "lead";
  }

  if (
    value === "public-card" ||
    value === "public card" ||
    value === "smarttap"
  ) {
    return "public-card";
  }

  if (value === "referral") {
    return "referral";
  }

  return "manual";
}

function mapBackendCustomer(
  backendCustomer: BackendCustomer,
): Customer {
  const createdAt = backendCustomer.created_at;
  const updatedAt = backendCustomer.updated_at || createdAt;

  const noteItems: CustomerNote[] = backendCustomer.notes?.trim()
    ? [
        {
          id: `backend-note-${backendCustomer.id}`,
          content: backendCustomer.notes.trim(),
          createdAt: updatedAt,
        },
      ]
    : [];

  return normalizeCustomer({
    id: String(backendCustomer.id),
    name: backendCustomer.full_name,
    email: backendCustomer.email || "",
    phone: backendCustomer.phone || "",
    company: backendCustomer.company || "",
    service: "",
    status: normalizeBackendCustomerStatus(
      backendCustomer.status,
    ),
    source: normalizeBackendCustomerSource(
      backendCustomer.source,
    ),
    priority: "standard",
    assignedTo: "Unassigned",
    tags: [],
    lifetimeValue: 0,
    createdAt,
    updatedAt,
    lastInteraction: updatedAt,
    nextFollowUp: "",
    notes: noteItems,
    activities: [
      {
        id: `backend-activity-${backendCustomer.id}`,
        title: "Customer loaded",
        description:
          "Customer profile was loaded from the SmartTap backend.",
        createdAt,
      },
    ],
  });
}

function formatDate(
  value: string,
): string {
  if (!value) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

function toDateTimeLocal(
  value: string,
): string {
  if (!value) {
    return "";
  }

  const date =
    new Date(value);

  const timezoneOffset =
    date.getTimezoneOffset() *
    60000;

  return new Date(
    date.getTime() -
      timezoneOffset,
  )
    .toISOString()
    .slice(0, 16);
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

  return initials || "CU";
}

function getStatusLabel(
  status: CustomerStatus,
): string {
  if (status === "active") {
    return "Active";
  }

  if (status === "onboarding") {
    return "Onboarding";
  }

  if (status === "inactive") {
    return "Inactive";
  }

  return "Archived";
}

function getSourceLabel(
  source: CustomerSource,
): string {
  if (source === "lead") {
    return "Converted lead";
  }

  if (
    source === "public-card"
  ) {
    return "Public card";
  }

  if (source === "referral") {
    return "Referral";
  }

  return "Manual";
}

function getHealthLabel(
  health: CustomerHealth,
): string {
  if (health === "healthy") {
    return "Healthy";
  }

  if (health === "attention") {
    return "Needs attention";
  }

  return "Critical";
}

function exportCustomersToCsv(
  customers: Customer[],
): void {
  const header = [
    "Name",
    "Email",
    "Phone",
    "Company",
    "Service",
    "Status",
    "Source",
    "Priority",
    "Health",
    "Health Score",
    "Assigned To",
    "Tags",
    "Lifetime Value",
    "Created At",
    "Next Follow-up",
  ];

  const rows = customers.map(
    (customer) => [
      customer.name,
      customer.email,
      customer.phone,
      customer.company,
      customer.service,
      getStatusLabel(
        customer.status,
      ),
      getSourceLabel(
        customer.source,
      ),
      customer.priority,
      getHealthLabel(
        customer.health,
      ),
      String(
        customer.healthScore,
      ),
      customer.assignedTo,
      customer.tags.join(" | "),
      String(
        customer.lifetimeValue,
      ),
      customer.createdAt,
      customer.nextFollowUp,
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
    "smarttap-customers.csv";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(
    objectUrl,
  );
}

export function CustomersPage() {
  const navigate =
    useNavigate();

  const menuRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  const [customers, setCustomers] =
    useState<Customer[]>([]);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [sourceFilter, setSourceFilter] =
    useState<SourceFilter>("all");

  const [sortOption, setSortOption] =
    useState<SortOption>("newest");

  const [selectedCustomerId, setSelectedCustomerId] =
    useState<string | null>(null);

  const [activeMenuCustomerId, setActiveMenuCustomerId] =
    useState<string | null>(null);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [noteText, setNoteText] =
    useState("");

  const [customerForm, setCustomerForm] =
    useState<CustomerForm>(
      EMPTY_FORM,
    );

  const [showCustomerForm, setShowCustomerForm] =
    useState(false);

  const [editingCustomerId, setEditingCustomerId] =
    useState<string | null>(null);

  const [deleteCustomerId, setDeleteCustomerId] =
    useState<string | null>(null);

  const [meetingCustomerId, setMeetingCustomerId] =
    useState<string | null>(null);

  const [meetingDate, setMeetingDate] =
    useState("");

  const loadCustomers = async ({
    showRefreshState = false,
  }: {
    showRefreshState?: boolean;
  } = {}) => {
    if (showRefreshState) {
      setIsRefreshing(true);
    }

    try {
      const backendCustomers =
        await getCustomers();

      setCustomers(
        backendCustomers.map(
          mapBackendCustomer,
        ),
      );

      if (showRefreshState) {
        toast.success(
          "Customer workspace refreshed.",
        );
      }
    } catch (error) {
      console.error(
        "Unable to load customers:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load customers.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    const syncCustomers = () => {
      void loadCustomers();
    };

    syncCustomers();

    window.addEventListener(
      "storage",
      syncCustomers,
    );

    window.addEventListener(
      "focus",
      syncCustomers,
    );

    return () => {
      window.removeEventListener(
        "storage",
        syncCustomers,
      );

      window.removeEventListener(
        "focus",
        syncCustomers,
      );
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent,
    ) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(
          event.target as Node,
        )
      ) {
        setActiveMenuCustomerId(
          null,
        );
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

  const selectedCustomer =
    useMemo(
      () =>
        customers.find(
          (customer) =>
            customer.id ===
            selectedCustomerId,
        ) ?? null,
      [
        customers,
        selectedCustomerId,
      ],
    );

  const deleteCustomer =
    useMemo(
      () =>
        customers.find(
          (customer) =>
            customer.id ===
            deleteCustomerId,
        ) ?? null,
      [
        customers,
        deleteCustomerId,
      ],
    );

  const meetingCustomer =
    useMemo(
      () =>
        customers.find(
          (customer) =>
            customer.id ===
            meetingCustomerId,
        ) ?? null,
      [
        customers,
        meetingCustomerId,
      ],
    );

  const filteredCustomers =
    useMemo(() => {
      const normalizedSearch =
        searchQuery
          .trim()
          .toLowerCase();

      const nextCustomers =
        customers.filter(
          (customer) => {
            const matchesStatus =
              statusFilter ===
                "all" ||
              customer.status ===
                statusFilter;

            const matchesSource =
              sourceFilter ===
                "all" ||
              customer.source ===
                sourceFilter;

            const searchableText =
              [
                customer.name,
                customer.email,
                customer.phone,
                customer.company,
                customer.service,
                customer.assignedTo,
                customer.tags.join(" "),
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

      return [...nextCustomers].sort(
        (
          firstCustomer,
          secondCustomer,
        ) => {
          if (
            sortOption ===
            "oldest"
          ) {
            return (
              new Date(
                firstCustomer.createdAt,
              ).getTime() -
              new Date(
                secondCustomer.createdAt,
              ).getTime()
            );
          }

          if (
            sortOption ===
            "value-high"
          ) {
            return (
              secondCustomer.lifetimeValue -
              firstCustomer.lifetimeValue
            );
          }

          if (
            sortOption ===
            "health-high"
          ) {
            return (
              secondCustomer.healthScore -
              firstCustomer.healthScore
            );
          }

          if (
            sortOption ===
            "name"
          ) {
            return firstCustomer.name.localeCompare(
              secondCustomer.name,
            );
          }

          return (
            new Date(
              secondCustomer.createdAt,
            ).getTime() -
            new Date(
              firstCustomer.createdAt,
            ).getTime()
          );
        },
      );
    }, [
      customers,
      searchQuery,
      sourceFilter,
      sortOption,
      statusFilter,
    ]);

  const summary =
    useMemo(() => {
      return {
        total: customers.length,
        active:
          customers.filter(
            (customer) =>
              customer.status ===
              "active",
          ).length,
        onboarding:
          customers.filter(
            (customer) =>
              customer.status ===
              "onboarding",
          ).length,
        vip:
          customers.filter(
            (customer) =>
              customer.priority ===
              "vip",
          ).length,
        value:
          customers.reduce(
            (
              total,
              customer,
            ) =>
              total +
              customer.lifetimeValue,
            0,
          ),
      };
    }, [customers]);

  const updateCustomerLocal = (
    customerId: string,
    updater: (
      customer: Customer,
    ) => Customer,
  ) => {
    setCustomers(
      (currentCustomers) =>
        currentCustomers.map(
          (customer) => {
            if (
              customer.id !==
              customerId
            ) {
              return customer;
            }

            const updatedCustomer =
              updater(customer);

            const health =
              calculateHealth(
                updatedCustomer,
              );

            return {
              ...updatedCustomer,
              health: health.health,
              healthScore:
                health.healthScore,
            };
          },
        ),
    );
  };

  const closeDrawer = () => {
    setSelectedCustomerId(
      null,
    );

    setNoteText(
      "",
    );
  };

  const handleStatusChange = async (
    customer: Customer,
    status: CustomerStatus,
  ) => {
    const customerId = Number(customer.id);

    if (!Number.isInteger(customerId)) {
      toast.error("Invalid customer id.");
      return;
    }

    try {
      const updated =
        await updateBackendCustomer(
          customerId,
          {
            status: getStatusLabel(status),
          },
        );

      const now =
        updated.updated_at ||
        new Date().toISOString();

      updateCustomerLocal(
        customer.id,
        (currentCustomer) => ({
          ...currentCustomer,
          status:
            normalizeBackendCustomerStatus(
              updated.status,
            ),
          updatedAt: now,
          lastInteraction: now,
          activities: [
            {
              id: createId("activity"),
              title: `Status changed to ${getStatusLabel(
                status,
              )}`,
              description:
                "Customer status was updated in the SmartTap backend.",
              createdAt: now,
            },
            ...currentCustomer.activities,
          ],
        }),
      );

      toast.success(
        `Customer moved to ${getStatusLabel(
          status,
        )}.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update customer status.",
      );
    }
  };

  const handlePriorityChange = (
    customer: Customer,
    priority: CustomerPriority,
  ) => {
    const now =
      new Date().toISOString();

    updateCustomerLocal(
      customer.id,
      (
        currentCustomer,
      ) => ({
        ...currentCustomer,
        priority,
        updatedAt: now,
        lastInteraction: now,
        activities: [
          {
            id: createId(
              "activity",
            ),
            title:
              "Priority updated",
            description: `Customer priority changed to ${priority}.`,
            createdAt: now,
          },
          ...currentCustomer.activities,
        ],
      }),
    );

    toast.success(
      "Customer priority updated.",
    );
  };

  const handleAddNote = async () => {
    const customerId =
      selectedCustomerId;

    const content = noteText.trim();

    if (!customerId) {
      toast.error(
        "Open a customer first.",
      );
      return;
    }

    if (!content) {
      toast.error(
        "Write a note before saving.",
      );
      return;
    }

    const numericCustomerId =
      Number(customerId);

    if (!Number.isInteger(numericCustomerId)) {
      toast.error("Invalid customer id.");
      return;
    }

    const currentCustomer =
      customers.find(
        (customer) =>
          customer.id === customerId,
      );

    if (!currentCustomer) {
      toast.error("Customer not found.");
      return;
    }

    const combinedNotes = [
      content,
      ...currentCustomer.notes.map(
        (note) => note.content,
      ),
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const updated =
        await updateBackendCustomer(
          numericCustomerId,
          {
            notes: combinedNotes,
          },
        );

      const now =
        updated.updated_at ||
        new Date().toISOString();

      updateCustomerLocal(
        customerId,
        (customer) => ({
          ...customer,
          updatedAt: now,
          lastInteraction: now,
          notes: [
            {
              id: createId("note"),
              content,
              createdAt: now,
            },
            ...customer.notes,
          ],
          activities: [
            {
              id: createId("activity"),
              title: "Note added",
              description: content,
              createdAt: now,
            },
            ...customer.activities,
          ],
        }),
      );

      setNoteText("");

      toast.success(
        "Customer note saved to backend.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save customer note.",
      );
    }
  };

  const openCreateCustomer = () => {
    setEditingCustomerId(null);
    setCustomerForm(
      EMPTY_FORM,
    );
    setShowCustomerForm(true);
  };

  const openEditCustomer = (
    customer: Customer,
  ) => {
    setEditingCustomerId(
      customer.id,
    );

    setCustomerForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      company: customer.company,
      service: customer.service,
      lifetimeValue: String(
        customer.lifetimeValue,
      ),
      nextFollowUp:
        toDateTimeLocal(
          customer.nextFollowUp,
        ),
      assignedTo:
        customer.assignedTo,
      tags:
        customer.tags.join(", "),
      status: customer.status,
      priority:
        customer.priority,
    });

    setShowCustomerForm(true);
    setActiveMenuCustomerId(
      null,
    );
  };

  const handleCustomerFormSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!customerForm.name.trim()) {
      toast.error(
        "Customer name is required.",
      );
      return;
    }

    if (
      customerForm.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        customerForm.email,
      )
    ) {
      toast.error(
        "Please enter a valid email address.",
      );
      return;
    }

    const tags = customerForm.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 8);

    try {
      if (editingCustomerId) {
        const customerId =
          Number(editingCustomerId);

        if (!Number.isInteger(customerId)) {
          toast.error("Invalid customer id.");
          return;
        }

        const updated =
          await updateBackendCustomer(
            customerId,
            {
              full_name:
                customerForm.name.trim(),
              email:
                customerForm.email.trim() ||
                undefined,
              phone:
                customerForm.phone.trim() ||
                undefined,
              company:
                customerForm.company.trim() ||
                undefined,
              status:
                getStatusLabel(
                  customerForm.status,
                ),
              source: "SmartTap",
            },
          );

        const now =
          updated.updated_at ||
          new Date().toISOString();

        updateCustomerLocal(
          editingCustomerId,
          (currentCustomer) => ({
            ...currentCustomer,
            name: updated.full_name,
            email: updated.email || "",
            phone: updated.phone || "",
            company:
              updated.company || "",
            service:
              customerForm.service.trim(),
            lifetimeValue:
              Number(
                customerForm.lifetimeValue ||
                  0,
              ),
            nextFollowUp:
              customerForm.nextFollowUp
                ? new Date(
                    customerForm.nextFollowUp,
                  ).toISOString()
                : "",
            assignedTo:
              customerForm.assignedTo.trim() ||
              "Unassigned",
            tags,
            status:
              normalizeBackendCustomerStatus(
                updated.status,
              ),
            priority:
              customerForm.priority,
            updatedAt: now,
            lastInteraction: now,
            activities: [
              {
                id: createId("activity"),
                title: "Customer updated",
                description:
                  "Customer profile information was updated in the SmartTap backend.",
                createdAt: now,
              },
              ...currentCustomer.activities,
            ],
          }),
        );

        toast.success(
          "Customer updated successfully.",
        );
      } else {
        const cards =
          await getMySmartTapCards();

        const activeCard =
          cards.find(
            (card) => card.is_active,
          ) || cards[0];

        if (!activeCard) {
          toast.error(
            "Create a SmartTap card before adding a customer.",
          );
          return;
        }

        const created =
          await createCustomer({
            company_id:
              activeCard.company_id,
            full_name:
              customerForm.name.trim(),
            email:
              customerForm.email.trim() ||
              undefined,
            phone:
              customerForm.phone.trim() ||
              undefined,
            company:
              customerForm.company.trim() ||
              undefined,
            customer_type: "Individual",
            status:
              getStatusLabel(
                customerForm.status,
              ),
            source: "SmartTap",
          });

        const newCustomer =
          mapBackendCustomer(created);

        const enrichedCustomer:
          Customer = {
          ...newCustomer,
          service:
            customerForm.service.trim(),
          lifetimeValue:
            Number(
              customerForm.lifetimeValue ||
                0,
            ),
          nextFollowUp:
            customerForm.nextFollowUp
              ? new Date(
                  customerForm.nextFollowUp,
                ).toISOString()
              : "",
          assignedTo:
            customerForm.assignedTo.trim() ||
            "Unassigned",
          tags,
          priority:
            customerForm.priority,
        };

        const health =
          calculateHealth(
            enrichedCustomer,
          );

        setCustomers(
          (currentCustomers) => [
            {
              ...enrichedCustomer,
              health: health.health,
              healthScore:
                health.healthScore,
            },
            ...currentCustomers,
          ],
        );

        toast.success(
          "Customer saved to backend successfully.",
        );
      }

      setCustomerForm(EMPTY_FORM);
      setEditingCustomerId(null);
      setShowCustomerForm(false);
    } catch (error) {
      console.error(
        "Customer save failed:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save customer.",
      );
    }
  };

  const confirmDeleteCustomer =
    async () => {
      if (!deleteCustomer) {
        return;
      }

      const customerId =
        Number(deleteCustomer.id);

      if (!Number.isInteger(customerId)) {
        toast.error("Invalid customer id.");
        return;
      }

      try {
        await deleteBackendCustomer(
          customerId,
        );

        setCustomers(
          (currentCustomers) =>
            currentCustomers.filter(
              (currentCustomer) =>
                currentCustomer.id !==
                deleteCustomer.id,
            ),
        );

        if (
          selectedCustomerId ===
          deleteCustomer.id
        ) {
          setSelectedCustomerId(null);
        }

        setDeleteCustomerId(null);

        toast.success(
          "Customer deleted from backend.",
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to delete customer.",
        );
      }
    };

  const handleArchiveCustomer = async (
    customer: Customer,
  ) => {
    const customerId = Number(customer.id);

    if (!Number.isInteger(customerId)) {
      toast.error("Invalid customer id.");
      return;
    }

    try {
      const updated =
        await updateBackendCustomer(
          customerId,
          {
            status: "Archived",
          },
        );

      const now =
        updated.updated_at ||
        new Date().toISOString();

      updateCustomerLocal(
        customer.id,
        (currentCustomer) => ({
          ...currentCustomer,
          status: "archived",
          updatedAt: now,
          lastInteraction: now,
          activities: [
            {
              id: createId("activity"),
              title: "Customer archived",
              description:
                "Customer was archived in the SmartTap backend.",
              createdAt: now,
            },
            ...currentCustomer.activities,
          ],
        }),
      );

      setActiveMenuCustomerId(null);
      closeDrawer();

      toast.success(
        "Customer archived.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to archive customer.",
      );
    }
  };

  const handleScheduleMeeting = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !meetingCustomer ||
      !meetingDate
    ) {
      toast.error(
        "Choose a meeting date and time.",
      );
      return;
    }

    const meetingIso =
      new Date(
        meetingDate,
      ).toISOString();

    const now =
      new Date().toISOString();

    updateCustomerLocal(
      meetingCustomer.id,
      (
        currentCustomer,
      ) => ({
        ...currentCustomer,
        nextFollowUp:
          meetingIso,
        updatedAt: now,
        lastInteraction: now,
        activities: [
          {
            id: createId(
              "activity",
            ),
            title:
              "Meeting scheduled",
            description: `Meeting scheduled for ${formatDate(
              meetingIso,
            )}.`,
            createdAt: now,
          },
          ...currentCustomer.activities,
        ],
      }),
    );

    setMeetingDate("");
    setMeetingCustomerId(
      null,
    );

    toast.success(
      "Meeting scheduled successfully.",
    );
  };

  const handleAskAiGO = (
    customer: Customer,
  ) => {
    const prompt = [
      "Analyse this SmartTap customer and give me:",
      "1. A short relationship summary",
      "2. The best next action",
      "3. A professional follow-up message",
      "4. Any upsell or renewal opportunity",
      "",
      `Customer: ${customer.name}`,
      `Company: ${customer.company || "Not provided"}`,
      `Email: ${customer.email || "Not provided"}`,
      `Phone: ${customer.phone || "Not provided"}`,
      `Service: ${customer.service || "Not assigned"}`,
      `Status: ${getStatusLabel(customer.status)}`,
      `Priority: ${customer.priority}`,
      `Health score: ${customer.healthScore}%`,
      `Lifetime value: ${formatCurrency(customer.lifetimeValue)}`,
      `Assigned executive: ${customer.assignedTo || "Unassigned"}`,
      `Next follow-up: ${formatDate(customer.nextFollowUp)}`,
      `Tags: ${customer.tags.length > 0 ? customer.tags.join(", ") : "None"}`,
    ].join("\n");

    window.localStorage.setItem(
      "smarttap.ai.customer-context",
      prompt,
    );

    setSelectedCustomerId(
      null,
    );

    setActiveMenuCustomerId(
      null,
    );

    toast.success(
      "Opening AiGO with customer context...",
    );

    navigate(
      "/ai-assistant",
    );
  };

  return (
    <div className="dashboard-page customers-page">
      <header className="dashboard-page__header customers-page__header">
        <div className="dashboard-page__heading">
          <span className="dashboard-page__eyebrow">
            <Sparkles
              size={15}
              aria-hidden="true"
            />
            Customer relationship center
          </span>

          <h1 className="dashboard-page__title">
            SmartTap Customers
          </h1>

          <p className="dashboard-page__description">
            Manage relationships, services,
            follow-ups and customer value from
            one premium workspace.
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
                    ? "customers-page__refresh-icon customers-page__refresh-icon--active"
                    : "customers-page__refresh-icon"
                }
                aria-hidden="true"
              />
            }
            disabled={isRefreshing}
            onClick={() => {
              void loadCustomers({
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
              filteredCustomers.length ===
              0
            }
            onClick={() => {
              exportCustomersToCsv(
                filteredCustomers,
              );

              toast.success(
                "Customer CSV exported.",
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
            onClick={
              openCreateCustomer
            }
          >
            Add customer
          </SmartButton>
        </div>
      </header>

      <section className="customers-page__summary-grid">
        <article className="customers-page__summary-card customers-page__summary-card--violet">
          <span>
            <UsersRound
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Total customers
            </small>
            <strong>
              {summary.total}
            </strong>
            <p>
              All customer relationships
            </p>
          </div>
        </article>

        <article className="customers-page__summary-card customers-page__summary-card--green">
          <span>
            <UserCheck
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Active
            </small>
            <strong>
              {summary.active}
            </strong>
            <p>
              Currently engaged customers
            </p>
          </div>
        </article>

        <article className="customers-page__summary-card customers-page__summary-card--blue">
          <span>
            <ShieldCheck
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Onboarding
            </small>
            <strong>
              {summary.onboarding}
            </strong>
            <p>
              New customer onboarding
            </p>
          </div>
        </article>

        <article className="customers-page__summary-card customers-page__summary-card--gold">
          <span>
            <Star
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              VIP customers
            </small>
            <strong>
              {summary.vip}
            </strong>
            <p>
              High-priority relationships
            </p>
          </div>
        </article>

        <article className="customers-page__summary-card customers-page__summary-card--orange">
          <span>
            <CircleDollarSign
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <small>
              Customer value
            </small>
            <strong>
              {formatCurrency(
                summary.value,
              )}
            </strong>
            <p>
              Total recorded lifetime value
            </p>
          </div>
        </article>
      </section>

      <section className="customers-page__toolbar dashboard-surface">
        <div className="customers-page__search">
          <Search
            size={20}
            aria-hidden="true"
          />

          <input
            type="search"
            placeholder="Search customer, company, service, tag or phone..."
            aria-label="Search customers"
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
              aria-label="Clear customer search"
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
          ariaLabel="Filter customers by status"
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
                  ? "View every customer"
                  : `View ${option.label.toLowerCase()} customers`,
            }),
          )}
          onChange={(value) =>
            setStatusFilter(
              value as StatusFilter,
            )
          }
        />

        <SmartSelect
          ariaLabel="Filter customers by source"
          value={sourceFilter}
          options={SOURCE_OPTIONS}
          onChange={(value) =>
            setSourceFilter(
              value as SourceFilter,
            )
          }
        />

        <SmartSelect
          ariaLabel="Sort customers"
          value={sortOption}
          options={SORT_OPTIONS}
          onChange={(value) =>
            setSortOption(
              value as SortOption,
            )
          }
        />

        <div className="customers-page__result-count">
          <strong>
            {filteredCustomers.length}
          </strong>
          <span>
            {filteredCustomers.length ===
            1
              ? "customer"
              : "customers"}
          </span>
        </div>
      </section>

      {filteredCustomers.length ===
      0 ? (
        <section className="customers-page__empty dashboard-surface">
          <div className="customers-page__empty-visual">
            <span>
              <Building2
                size={30}
                aria-hidden="true"
              />
            </span>
            <i />
            <i />
            <i />
          </div>

          <span>
            No customers found
          </span>

          <h2>
            Build valuable customer
            relationships in one place
          </h2>

          <p>
            Add customers manually or convert
            qualified leads. SmartTap will keep
            their services, notes, health and
            follow-ups organised.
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
            onClick={
              openCreateCustomer
            }
          >
            Add first customer
          </SmartButton>
        </section>
      ) : (
        <section className="customers-page__grid">
          {filteredCustomers.map(
            (customer) => (
              <article
                key={customer.id}
                className={`customer-card customer-card--${customer.priority}`}
              >
                <header className="customer-card__header">
                  <span className="customer-card__avatar">
                    {getInitials(
                      customer.name,
                    )}
                    <i />
                  </span>

                  <div className="customer-card__identity">
                    <h2>
                      {customer.name}
                    </h2>

                    <p>
                      {customer.company ||
                        "Independent customer"}
                    </p>

                    <span>
                      <Clock3
                        size={14}
                        aria-hidden="true"
                      />
                      Customer since{" "}
                      {formatDate(
                        customer.createdAt,
                      )}
                    </span>
                  </div>

                  <div
                    ref={
                      activeMenuCustomerId ===
                      customer.id
                        ? menuRef
                        : undefined
                    }
                    className="customer-card__menu-wrap"
                  >
                    <button
                      type="button"
                      className="customer-card__menu-button"
                      aria-label={`Open ${customer.name} actions`}
                      aria-expanded={
                        activeMenuCustomerId ===
                        customer.id
                      }
                      onClick={() =>
                        setActiveMenuCustomerId(
                          (
                            currentCustomerId,
                          ) =>
                            currentCustomerId ===
                            customer.id
                              ? null
                              : customer.id,
                        )
                      }
                    >
                      <MoreHorizontal
                        size={21}
                        aria-hidden="true"
                      />
                    </button>

                    {activeMenuCustomerId ===
                      customer.id && (
                      <div className="customer-card__menu">
                        <button
                          type="button"
                          onClick={() =>
                            openEditCustomer(
                              customer,
                            )
                          }
                        >
                          <Edit3
                            size={16}
                          />
                          Edit customer
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMeetingCustomerId(
                              customer.id,
                            );
                            setActiveMenuCustomerId(
                              null,
                            );
                          }}
                        >
                          <CalendarDays
                            size={16}
                          />
                          Schedule meeting
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();

                            handleAskAiGO(
                              customer,
                            );
                          }}
                        >
                          <WandSparkles
                            size={16}
                          />
                          Ask AiGO
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void handleArchiveCustomer(
                              customer,
                            );
                          }}
                        >
                          <Archive
                            size={16}
                          />
                          Archive
                        </button>

                        <button
                          type="button"
                          className="customer-card__menu-delete"
                          onClick={() => {
                            setDeleteCustomerId(
                              customer.id,
                            );
                            setActiveMenuCustomerId(
                              null,
                            );
                          }}
                        >
                          <Trash2
                            size={16}
                          />
                          Delete customer
                        </button>
                      </div>
                    )}
                  </div>
                </header>

                <div className="customer-card__badges">
                  <span
                    className={`customer-card__status customer-card__status--${customer.status}`}
                  >
                    <i />
                    {getStatusLabel(
                      customer.status,
                    )}
                  </span>

                  <span className="customer-card__source">
                    {getSourceLabel(
                      customer.source,
                    )}
                  </span>

                  <span
                    className={`customer-card__priority customer-card__priority--${customer.priority}`}
                  >
                    <Star
                      size={14}
                      aria-hidden="true"
                    />
                    {customer.priority}
                  </span>
                </div>

                <div className="customer-card__health-row">
                  <div>
                    <small>
                      Customer health
                    </small>
                    <strong>
                      {getHealthLabel(
                        customer.health,
                      )}
                    </strong>
                  </div>

                  <span
                    className={`customer-card__health-score customer-card__health-score--${customer.health}`}
                  >
                    {customer.healthScore}%
                  </span>
                </div>

                <div className="customer-card__health-track">
                  <i
                    className={`customer-card__health-fill customer-card__health-fill--${customer.health}`}
                    style={{
                      width: `${customer.healthScore}%`,
                    }}
                  />
                </div>

                <div className="customer-card__service">
                  <small>
                    Service
                  </small>
                  <strong>
                    {customer.service ||
                      "Not assigned"}
                  </strong>
                </div>

                {customer.tags.length >
                  0 && (
                  <div className="customer-card__tags">
                    {customer.tags
                      .slice(0, 3)
                      .map((tag) => (
                        <span
                          key={tag}
                        >
                          {tag}
                        </span>
                      ))}
                  </div>
                )}

                <div className="customer-card__contact-row">
                  {customer.phone ? (
                    <a
                      href={`tel:${customer.phone}`}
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

                  {customer.phone ? (
                    <a
                      href={`https://wa.me/${customer.phone.replace(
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

                  {customer.email ? (
                    <a
                      href={`mailto:${customer.email}`}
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

                <footer className="customer-card__footer">
                  <div>
                    <small>
                      Lifetime value
                    </small>
                    <strong>
                      {formatCurrency(
                        customer.lifetimeValue,
                      )}
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedCustomerId(
                        customer.id,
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

      {selectedCustomer &&
        createPortal(
        <div
          className="customers-page__drawer-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedCustomerId(
                null,
              );
            }
          }}
        >
          <aside
            className="customers-page__drawer"
            aria-label={`${selectedCustomer.name} customer details`}
          >
            <header className="customers-page__drawer-header">
              <div>
                <span className="customers-page__drawer-avatar">
                  {getInitials(
                    selectedCustomer.name,
                  )}
                </span>

                <div>
                  <small>
                    Customer profile
                  </small>
                  <h2>
                    {selectedCustomer.name}
                  </h2>
                  <p>
                    {selectedCustomer.company ||
                      "Independent customer"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close customer details"
                onClick={() =>
                  setSelectedCustomerId(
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

            <div className="customers-page__drawer-body">
              <section className="customers-page__drawer-hero">
                <div className="customers-page__health-ring">
                  <span>
                    {selectedCustomer.healthScore}
                    <small>%</small>
                  </span>
                </div>

                <div>
                  <small>
                    Relationship health
                  </small>
                  <h3>
                    {getHealthLabel(
                      selectedCustomer.health,
                    )}
                  </h3>
                  <p>
                    AiGO uses profile completeness,
                    service, value and follow-up
                    readiness to estimate customer
                    health.
                  </p>
                </div>
              </section>

              <section className="customers-page__drawer-actions">
                {selectedCustomer.phone && (
                  <a
                    href={`tel:${selectedCustomer.phone}`}
                  >
                    <Phone
                      size={18}
                      aria-hidden="true"
                    />
                    Call
                  </a>
                )}

                {selectedCustomer.phone && (
                  <a
                    href={`https://wa.me/${selectedCustomer.phone.replace(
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

                {selectedCustomer.email && (
                  <a
                    href={`mailto:${selectedCustomer.email}`}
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
                  onClick={(event) => {
                    event.stopPropagation();

                    setMeetingDate(
                      toDateTimeLocal(
                        selectedCustomer.nextFollowUp,
                      ),
                    );

                    setMeetingCustomerId(
                      selectedCustomer.id,
                    );

                    closeDrawer();
                  }}
                >
                  <CalendarDays
                    size={18}
                    aria-hidden="true"
                  />
                  Meeting
                </button>
              </section>

              <section className="customers-page__drawer-section">
                <div className="customers-page__drawer-section-heading">
                  <small>
                    Customer management
                  </small>
                  <h3>
                    Status and priority
                  </h3>
                </div>

                <div className="customers-page__drawer-select-grid">
                  <label>
                    Status
                    <select
                      value={
                        selectedCustomer.status
                      }
                      onChange={(event) => {
                        void handleStatusChange(
                          selectedCustomer,
                          event.target
                            .value as CustomerStatus,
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
                        selectedCustomer.priority
                      }
                      onChange={(event) =>
                        handlePriorityChange(
                          selectedCustomer,
                          event.target
                            .value as CustomerPriority,
                        )
                      }
                    >
                      <option value="standard">
                        Standard
                      </option>
                      <option value="priority">
                        Priority
                      </option>
                      <option value="vip">
                        VIP
                      </option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="customers-page__drawer-section">
                <div className="customers-page__drawer-section-heading">
                  <small>
                    Relationship intelligence
                  </small>
                  <h3>
                    Customer details
                  </h3>
                </div>

                <div className="customers-page__details-list">
                  <article>
                    <Mail
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>Email</small>
                      <strong>
                        {selectedCustomer.email ||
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
                        {selectedCustomer.phone ||
                          "Not provided"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <Building2
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>Company</small>
                      <strong>
                        {selectedCustomer.company ||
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
                      <small>Service</small>
                      <strong>
                        {selectedCustomer.service ||
                          "Not assigned"}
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
                        Lifetime value
                      </small>
                      <strong>
                        {formatCurrency(
                          selectedCustomer.lifetimeValue,
                        )}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <CalendarDays
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>
                        Next follow-up
                      </small>
                      <strong>
                        {formatDate(
                          selectedCustomer.nextFollowUp,
                        )}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <UserRound
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>
                        Assigned executive
                      </small>
                      <strong>
                        {selectedCustomer.assignedTo ||
                          "Unassigned"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <Clock3
                      size={18}
                      aria-hidden="true"
                    />
                    <div>
                      <small>
                        Last interaction
                      </small>
                      <strong>
                        {formatDate(
                          selectedCustomer.lastInteraction,
                        )}
                      </strong>
                    </div>
                  </article>
                </div>

                {selectedCustomer.tags.length >
                  0 && (
                  <div className="customers-page__drawer-tags">
                    <Tags
                      size={16}
                    />
                    {selectedCustomer.tags.map(
                      (tag) => (
                        <span
                          key={tag}
                        >
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                )}
              </section>

              <section className="customers-page__aigo-card">
                <span>
                  <WandSparkles
                    size={22}
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <small>
                    AiGO relationship insight
                  </small>
                  <h3>
                    {selectedCustomer.healthScore >=
                    75
                      ? "Strong relationship with good upsell potential."
                      : "Complete the missing details and schedule a follow-up."}
                  </h3>
                  <p>
                    Best next action:{" "}
                    {selectedCustomer.nextFollowUp
                      ? "Prepare for the scheduled follow-up."
                      : "Schedule a follow-up and add a clear internal note."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();

                    handleAskAiGO(
                      selectedCustomer,
                    );
                  }}
                >
                  Ask AiGO
                </button>
              </section>

              <section className="customers-page__drawer-section">
                <div className="customers-page__drawer-section-heading">
                  <small>
                    Internal notes
                  </small>
                  <h3>
                    Add a customer note
                  </h3>
                </div>

                <textarea
                  className="customers-page__note-input"
                  placeholder="Write a useful customer note..."
                  value={noteText}
                  onChange={(event) =>
                    setNoteText(
                      event.target.value,
                    )
                  }
                />

                <button
                  type="button"
                  className="customers-page__save-note-button"
                  disabled={
                    !noteText.trim()
                  }
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void handleAddNote();
                  }}
                >
                  Save note
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                  />
                </button>

                {selectedCustomer.notes.length >
                  0 && (
                  <div className="customers-page__notes-list">
                    {selectedCustomer.notes.map(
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

              <section className="customers-page__drawer-section">
                <div className="customers-page__drawer-section-heading">
                  <small>
                    Customer journey
                  </small>
                  <h3>
                    Activity timeline
                  </h3>
                </div>

                <div className="customers-page__timeline">
                  {selectedCustomer.activities.map(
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

            <footer className="customers-page__drawer-footer">
              <button
                type="button"
                className="customers-page__delete-button"
                onClick={(event) => {
                  event.stopPropagation();

                  setDeleteCustomerId(
                    selectedCustomer.id,
                  );

                  closeDrawer();
                }}
              >
                <Trash2
                  size={18}
                  aria-hidden="true"
                />
                Delete
              </button>

              <button
                type="button"
                className="customers-page__archive-button"
                onClick={(event) => {
                  event.stopPropagation();

                  void handleArchiveCustomer(
                    selectedCustomer,
                  );
                }}
              >
                <Archive
                  size={18}
                  aria-hidden="true"
                />
                Archive
              </button>

              <SmartButton
                type="button"
                size="md"
                variant="arrow"
                leftIcon={
                  <Edit3
                    size={18}
                    aria-hidden="true"
                  />
                }
                rightIcon={
                  <ExternalLink
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={() =>
                  openEditCustomer(
                    selectedCustomer,
                  )
                }
              >
                Edit profile
              </SmartButton>
            </footer>
          </aside>
        </div>,
        document.body,
      )}

      {showCustomerForm &&
        createPortal(
        <div
          className="customers-page__modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setShowCustomerForm(
                false,
              );
            }
          }}
        >
          <section className="customers-page__modal customers-page__modal--large">
            <header>
              <span>
                {editingCustomerId ? (
                  <Edit3
                    size={23}
                    aria-hidden="true"
                  />
                ) : (
                  <Plus
                    size={23}
                    aria-hidden="true"
                  />
                )}
              </span>

              <div>
                <small>
                  {editingCustomerId
                    ? "Customer editor"
                    : "Manual customer"}
                </small>
                <h2>
                  {editingCustomerId
                    ? "Update customer relationship"
                    : "Add a customer relationship"}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close customer form"
                onClick={() =>
                  setShowCustomerForm(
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
                handleCustomerFormSubmit
              }
            >
              <div className="customers-page__form-progress">
                <span>
                  <BadgeCheck
                    size={16}
                  />
                  Profile
                </span>
                <i />
                <span>
                  <HeartPulse
                    size={16}
                  />
                  Relationship
                </span>
                <i />
                <span>
                  <Pin
                    size={16}
                  />
                  Follow-up
                </span>
              </div>

              <label>
                Customer name
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={
                    customerForm.name
                  }
                  onChange={(event) =>
                    setCustomerForm(
                      (currentForm) => ({
                        ...currentForm,
                        name:
                          event.target.value,
                      }),
                    )
                  }
                />
              </label>

              <div className="customers-page__modal-grid">
                <label>
                  Email
                  <input
                    type="email"
                    placeholder="customer@example.com"
                    value={
                      customerForm.email
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          email:
                            event.target.value,
                        }),
                      )
                    }
                  />
                </label>

                <label>
                  Phone
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={
                      customerForm.phone
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          phone:
                            event.target.value,
                        }),
                      )
                    }
                  />
                </label>
              </div>

              <div className="customers-page__modal-grid">
                <label>
                  Company
                  <input
                    type="text"
                    placeholder="Company or organization"
                    value={
                      customerForm.company
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          company:
                            event.target.value,
                        }),
                      )
                    }
                  />
                </label>

                <label>
                  Assigned executive
                  <input
                    type="text"
                    placeholder="Team member name"
                    value={
                      customerForm.assignedTo
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          assignedTo:
                            event.target.value,
                        }),
                      )
                    }
                  />
                </label>
              </div>

              <label>
                Service
                <input
                  type="text"
                  placeholder="Purchased service or solution"
                  value={
                    customerForm.service
                  }
                  onChange={(event) =>
                    setCustomerForm(
                      (currentForm) => ({
                        ...currentForm,
                        service:
                          event.target.value,
                      }),
                    )
                  }
                />
              </label>

              <label>
                Tags
                <input
                  type="text"
                  placeholder="VIP, AI, Renewal, Enterprise"
                  value={
                    customerForm.tags
                  }
                  onChange={(event) =>
                    setCustomerForm(
                      (currentForm) => ({
                        ...currentForm,
                        tags:
                          event.target.value,
                      }),
                    )
                  }
                />
                <small>
                  Separate tags with commas.
                </small>
              </label>

              <div className="customers-page__modal-grid">
                <label>
                  Lifetime value
                  <input
                    type="number"
                    min="0"
                    placeholder="50000"
                    value={
                      customerForm.lifetimeValue
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          lifetimeValue:
                            event.target.value,
                        }),
                      )
                    }
                  />
                </label>

                <label>
                  Next follow-up
                  <input
                    type="datetime-local"
                    value={
                      customerForm.nextFollowUp
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          nextFollowUp:
                            event.target.value,
                        }),
                      )
                    }
                  />
                </label>
              </div>

              <div className="customers-page__modal-grid">
                <label>
                  Status
                  <select
                    value={
                      customerForm.status
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          status:
                            event.target
                              .value as CustomerStatus,
                        }),
                      )
                    }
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
                      customerForm.priority
                    }
                    onChange={(event) =>
                      setCustomerForm(
                        (
                          currentForm,
                        ) => ({
                          ...currentForm,
                          priority:
                            event.target
                              .value as CustomerPriority,
                        }),
                      )
                    }
                  >
                    <option value="standard">
                      Standard
                    </option>
                    <option value="priority">
                      Priority
                    </option>
                    <option value="vip">
                      VIP
                    </option>
                  </select>
                </label>
              </div>

              <div className="customers-page__modal-actions">
                <SmartButton
                  type="button"
                  size="md"
                  variant="secondary"
                  onClick={() =>
                    setShowCustomerForm(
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
                  {editingCustomerId
                    ? "Save changes"
                    : "Add customer"}
                </SmartButton>
              </div>
            </form>
          </section>
        </div>,
        document.body,
      )}

      {meetingCustomer &&
        createPortal(
        <div className="customers-page__modal-backdrop">
          <section className="customers-page__modal customers-page__modal--compact">
            <header>
              <span>
                <CalendarDays
                  size={23}
                />
              </span>

              <div>
                <small>
                  Customer meeting
                </small>
                <h2>
                  Schedule with{" "}
                  {meetingCustomer.name}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close meeting form"
                onClick={() =>
                  setMeetingCustomerId(
                    null,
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
                handleScheduleMeeting
              }
            >
              <label>
                Meeting date and time
                <input
                  type="datetime-local"
                  value={meetingDate}
                  onChange={(event) =>
                    setMeetingDate(
                      event.target.value,
                    )
                  }
                />
              </label>

              <div className="customers-page__meeting-preview">
                <CalendarDays
                  size={20}
                />
                <div>
                  <strong>
                    SmartTap customer follow-up
                  </strong>
                  <small>
                    This meeting will be added to
                    the customer timeline and next
                    follow-up.
                  </small>
                </div>
              </div>

              <div className="customers-page__modal-actions">
                <SmartButton
                  type="button"
                  size="md"
                  variant="secondary"
                  onClick={() =>
                    setMeetingCustomerId(
                      null,
                    )
                  }
                >
                  Cancel
                </SmartButton>

                <SmartButton
                  type="submit"
                  size="md"
                  variant="arrow"
                >
                  Schedule meeting
                </SmartButton>
              </div>
            </form>
          </section>
        </div>,
        document.body,
      )}

      {deleteCustomer &&
        createPortal(
        <div className="customers-page__modal-backdrop">
          <section className="customers-page__confirm-modal">
            <span>
              <Trash2
                size={26}
              />
            </span>

            <small>
              Permanent action
            </small>

            <h2>
              Delete {deleteCustomer.name}?
            </h2>

            <p>
              This removes the customer profile,
              notes and activity history from this
              browser. This action cannot be
              undone.
            </p>

            <div>
              <SmartButton
                type="button"
                size="md"
                variant="secondary"
                onClick={() =>
                  setDeleteCustomerId(
                    null,
                  )
                }
              >
                Keep customer
              </SmartButton>

              <button
                type="button"
                className="customers-page__confirm-delete"
                onClick={
                  confirmDeleteCustomer
                }
              >
                <Trash2
                  size={17}
                />
                Delete permanently
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </div>
  );
}