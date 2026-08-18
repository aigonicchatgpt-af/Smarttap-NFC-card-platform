import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Filter,
  Flag,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import {
  createFollowUp,
  deleteFollowUp,
  getFollowUps,
  updateFollowUp,
  type BackendFollowUp,
  type CreateFollowUpPayload,
} from "../../services/api/followUpApi";

import {
  getCustomers,
  type BackendCustomer,
} from "../../services/api/customerApi";

import "./FollowUpsPage.css";

/* =========================================================
   TYPES
========================================================= */

type FollowUpFilter =
  | "All"
  | "Pending"
  | "Completed"
  | "Overdue";

type PriorityFilter =
  | "All"
  | "Low"
  | "Medium"
  | "High";

type FollowUpForm = {
  customer_id: string;
  followup_date: string;
  followup_time: string;
  priority: string;
  status: string;
  assigned_to: string;
  remarks: string;
};

const EMPTY_FORM: FollowUpForm = {
  customer_id: "",
  followup_date: "",
  followup_time: "",
  priority: "Medium",
  status: "Pending",
  assigned_to: "",
  remarks: "",
};

/* =========================================================
   HELPERS
========================================================= */

function getToday(): string {
  const now = new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1,
    ).padStart(
      2,
      "0",
    );

  const day =
    String(
      now.getDate(),
    ).padStart(
      2,
      "0",
    );

  return `${year}-${month}-${day}`;
}

function formatDate(
  value: string,
): string {
  if (!value) {
    return "—";
  }

  const date =
    new Date(
      `${value}T00:00:00`,
    );

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function formatTime(
  value: string,
): string {
  if (!value) {
    return "—";
  }

  const parts =
    value.split(":");

  if (
    parts.length < 2
  ) {
    return value;
  }

  const date =
    new Date();

  date.setHours(
    Number(parts[0]),
    Number(parts[1]),
    0,
    0,
  );

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      hour: "numeric",
      minute: "2-digit",
    },
  ).format(date);
}

function getErrorMessage(
  error: unknown,
): string {
  if (
    error instanceof Error
  ) {
    return error.message;
  }

  return "Something went wrong.";
}

function isOverdue(
  followUp: BackendFollowUp,
): boolean {
  if (
    followUp.status.toLowerCase() ===
    "completed"
  ) {
    return false;
  }

  const target =
    new Date(
      `${followUp.followup_date}T${followUp.followup_time}`,
    );

  return (
    !Number.isNaN(
      target.getTime(),
    ) &&
    target.getTime() <
      Date.now()
  );
}

/* =========================================================
   PAGE
========================================================= */

export default function FollowUpsPage() {
  const [
    followUps,
    setFollowUps,
  ] =
    useState<BackendFollowUp[]>(
      [],
    );

  const [
    customers,
    setCustomers,
  ] =
    useState<BackendCustomer[]>(
      [],
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    saving,
    setSaving,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState("");

  const [
    search,
    setSearch,
  ] =
    useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState<FollowUpFilter>(
      "All",
    );

  const [
    priorityFilter,
    setPriorityFilter,
  ] =
    useState<PriorityFilter>(
      "All",
    );

  const [
    showModal,
    setShowModal,
  ] =
    useState(false);

  const [
    editingFollowUp,
    setEditingFollowUp,
  ] =
    useState<BackendFollowUp | null>(
      null,
    );

  const [
    form,
    setForm,
  ] =
    useState<FollowUpForm>(
      EMPTY_FORM,
    );

  const today =
    getToday();

  /* =======================================================
     LOAD DATA
  ======================================================= */

  async function loadData() {
    try {
      setLoading(
        true,
      );

      setError("");

      const [
        followUpData,
        customerData,
      ] =
        await Promise.all([
          getFollowUps(),
          getCustomers(),
        ]);

      setFollowUps(
        followUpData,
      );

      setCustomers(
        customerData,
      );
    } catch (
      err
    ) {
      console.error(
        "Follow-up load error:",
        err,
      );

      setError(
        getErrorMessage(
          err,
        ),
      );
    } finally {
      setLoading(
        false,
      );
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  /* =======================================================
     CUSTOMER MAP
  ======================================================= */

  const customerMap =
    useMemo(
      () =>
        new Map(
          customers.map(
            (customer) => [
              customer.id,
              customer,
            ],
          ),
        ),
      [customers],
    );

  /* =======================================================
     STATS
  ======================================================= */

  const stats =
    useMemo(() => {
      const pending =
        followUps.filter(
          (item) =>
            item.status
              .toLowerCase() ===
            "pending",
        ).length;

      const completed =
        followUps.filter(
          (item) =>
            item.status
              .toLowerCase() ===
            "completed",
        ).length;

      const overdue =
        followUps.filter(
          isOverdue,
        ).length;

      const todayCount =
        followUps.filter(
          (item) =>
            item.followup_date ===
            today &&
            item.status
              .toLowerCase() !==
              "completed",
        ).length;

      return {
        total:
          followUps.length,
        pending,
        completed,
        overdue,
        today:
          todayCount,
      };
    }, [
      followUps,
      today,
    ]);

  /* =======================================================
     FILTER
  ======================================================= */

  const visibleFollowUps =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return [
        ...followUps,
      ]
        .filter(
          (item) => {
            const customer =
              customerMap.get(
                item.customer_id,
              );

            const calculatedStatus =
              isOverdue(item)
                ? "Overdue"
                : item.status;

            const matchesStatus =
              statusFilter ===
                "All" ||
              calculatedStatus
                .toLowerCase() ===
                statusFilter.toLowerCase();

            const matchesPriority =
              priorityFilter ===
                "All" ||
              item.priority
                .toLowerCase() ===
                priorityFilter.toLowerCase();

            const matchesSearch =
              !query ||
              [
                customer?.full_name,
                customer?.company,
                customer?.email,
                customer?.phone,
                item.assigned_to,
                item.remarks,
              ]
                .filter(
                  Boolean,
                )
                .some(
                  (value) =>
                    String(
                      value,
                    )
                      .toLowerCase()
                      .includes(
                        query,
                      ),
                );

            return (
              matchesStatus &&
              matchesPriority &&
              matchesSearch
            );
          },
        )
        .sort(
          (
            a,
            b,
          ) => {
            const first =
              new Date(
                `${a.followup_date}T${a.followup_time}`,
              ).getTime();

            const second =
              new Date(
                `${b.followup_date}T${b.followup_time}`,
              ).getTime();

            return (
              first -
              second
            );
          },
        );
    }, [
      followUps,
      customerMap,
      search,
      statusFilter,
      priorityFilter,
    ]);

  /* =======================================================
     CREATE MODAL
  ======================================================= */

  function openCreateModal() {
    setEditingFollowUp(
      null,
    );

    setForm({
      ...EMPTY_FORM,
      followup_date:
        today,
    });

    setError("");

    setShowModal(
      true,
    );
  }

  /* =======================================================
     EDIT MODAL
  ======================================================= */

  function openEditModal(
    followUp:
      BackendFollowUp,
  ) {
    setEditingFollowUp(
      followUp,
    );

    setForm({
      customer_id:
        String(
          followUp.customer_id,
        ),

      followup_date:
        followUp.followup_date,

      followup_time:
        followUp.followup_time.slice(
          0,
          5,
        ),

      priority:
        followUp.priority,

      status:
        followUp.status,

      assigned_to:
        followUp.assigned_to ??
        "",

      remarks:
        followUp.remarks ??
        "",
    });

    setError("");

    setShowModal(
      true,
    );
  }

  function closeModal() {
    if (saving) {
      return;
    }

    setShowModal(
      false,
    );

    setEditingFollowUp(
      null,
    );

    setForm(
      EMPTY_FORM,
    );

    setError("");
  }

  /* =======================================================
     SUBMIT
  ======================================================= */

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    if (
      !form.customer_id
    ) {
      setError(
        "Please select a customer.",
      );
      return;
    }

    if (
      !form.followup_date
    ) {
      setError(
        "Follow-up date is required.",
      );
      return;
    }

    if (
      !form.followup_time
    ) {
      setError(
        "Follow-up time is required.",
      );
      return;
    }

    try {
      setSaving(
        true,
      );

      if (
        editingFollowUp
      ) {
        const updated =
          await updateFollowUp(
            editingFollowUp.id,
            {
              followup_date:
                form.followup_date,

              followup_time:
                form.followup_time,

              priority:
                form.priority,

              status:
                form.status,

              assigned_to:
                form.assigned_to
                  .trim() ||
                null,

              remarks:
                form.remarks
                  .trim() ||
                null,
            },
          );

        setFollowUps(
          (previous) =>
            previous.map(
              (item) =>
                item.id ===
                updated.id
                  ? updated
                  : item,
            ),
        );
      } else {
        const payload:
          CreateFollowUpPayload = {
            customer_id:
              Number(
                form.customer_id,
              ),

            followup_date:
              form.followup_date,

            followup_time:
              form.followup_time,

            priority:
              form.priority,

            status:
              form.status,

            assigned_to:
              form.assigned_to
                .trim() ||
              null,

            remarks:
              form.remarks
                .trim() ||
              null,
          };

        const created =
          await createFollowUp(
            payload,
          );

        setFollowUps(
          (previous) => [
            ...previous,
            created,
          ],
        );
      }

      setShowModal(
        false,
      );

      setEditingFollowUp(
        null,
      );

      setForm(
        EMPTY_FORM,
      );
    } catch (
      err
    ) {
      console.error(
        "Follow-up save error:",
        err,
      );

      setError(
        getErrorMessage(
          err,
        ),
      );
    } finally {
      setSaving(
        false,
      );
    }
  }

  /* =======================================================
     MARK COMPLETE
  ======================================================= */

  async function markCompleted(
    followUp:
      BackendFollowUp,
  ) {
    try {
      const updated =
        await updateFollowUp(
          followUp.id,
          {
            status:
              "Completed",
          },
        );

      setFollowUps(
        (previous) =>
          previous.map(
            (item) =>
              item.id ===
              updated.id
                ? updated
                : item,
          ),
      );
    } catch (
      err
    ) {
      setError(
        getErrorMessage(
          err,
        ),
      );
    }
  }

  /* =======================================================
     DELETE
  ======================================================= */

  async function removeFollowUp(
    followUp:
      BackendFollowUp,
  ) {
    const customer =
      customerMap.get(
        followUp.customer_id,
      );

    const confirmed =
      window.confirm(
        `Delete follow-up for ${
          customer
            ?.full_name ||
          `Customer #${followUp.customer_id}`
        }?`,
      );

    if (
      !confirmed
    ) {
      return;
    }

    try {
      await deleteFollowUp(
        followUp.id,
      );

      setFollowUps(
        (previous) =>
          previous.filter(
            (item) =>
              item.id !==
              followUp.id,
          ),
      );
    } catch (
      err
    ) {
      setError(
        getErrorMessage(
          err,
        ),
      );
    }
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="followups-page">

      {/* ===================================================
          HERO
      =================================================== */}

      <section className="followups-hero">

        <div>
          <span className="followups-eyebrow">
            <RefreshCw
              size={16}
            />

            SMARTTAP CRM
          </span>

          <h1>
            Follow-ups
          </h1>

          <p>
            Keep every customer
            conversation moving with
            scheduled follow-ups,
            priorities and completion
            tracking.
          </p>
        </div>

        <div className="followups-hero-actions">

          <button
            type="button"
            className="followups-secondary-button"
            onClick={() =>
              void loadData()
            }
          >
            <RefreshCw
              size={17}
            />

            Refresh
          </button>

          <button
            type="button"
            className="followups-primary-button"
            onClick={
              openCreateModal
            }
          >
            <Plus
              size={18}
            />

            New follow-up
          </button>

        </div>

      </section>

      {/* ===================================================
          ERROR
      =================================================== */}

      {error &&
        !showModal && (
          <div className="followups-error">
            <AlertCircle
              size={18}
            />

            {error}
          </div>
        )}

      {/* ===================================================
          STATS
      =================================================== */}

      <section className="followups-stats">

        <StatCard
          label="Total"
          value={
            stats.total
          }
          text="All follow-ups"
          icon={
            <CalendarDays />
          }
        />

        <StatCard
          label="Today"
          value={
            stats.today
          }
          text="Due today"
          icon={
            <Clock3 />
          }
        />

        <StatCard
          label="Pending"
          value={
            stats.pending
          }
          text="Needs attention"
          icon={
            <RefreshCw />
          }
        />

        <StatCard
          label="Completed"
          value={
            stats.completed
          }
          text="Successfully closed"
          icon={
            <CheckCircle2 />
          }
        />

        <StatCard
          label="Overdue"
          value={
            stats.overdue
          }
          text="Past due"
          icon={
            <AlertCircle />
          }
        />

      </section>

      {/* ===================================================
          TOOLBAR
      =================================================== */}

      <section className="followups-toolbar">

        <label className="followups-search">

          <Search
            size={18}
          />

          <input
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
            placeholder="Search customer, company, assignee or remarks..."
          />

        </label>

        <div className="followups-filter">

          <Filter
            size={17}
          />

          <select
            value={
              statusFilter
            }
            onChange={(
              event,
            ) =>
              setStatusFilter(
                event
                  .target
                  .value as FollowUpFilter,
              )
            }
          >
            <option value="All">
              All status
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Completed">
              Completed
            </option>

            <option value="Overdue">
              Overdue
            </option>
          </select>

        </div>

        <div className="followups-filter">

          <Flag
            size={17}
          />

          <select
            value={
              priorityFilter
            }
            onChange={(
              event,
            ) =>
              setPriorityFilter(
                event
                  .target
                  .value as PriorityFilter,
              )
            }
          >
            <option value="All">
              All priority
            </option>

            <option value="High">
              High
            </option>

            <option value="Medium">
              Medium
            </option>

            <option value="Low">
              Low
            </option>
          </select>

        </div>

        <strong className="followups-count">
          {
            visibleFollowUps.length
          }{" "}
          follow-up
          {visibleFollowUps.length ===
          1
            ? ""
            : "s"}
        </strong>

      </section>

      {/* ===================================================
          CONTENT
      =================================================== */}

      {loading ? (
        <section className="followups-empty">

          <RefreshCw
            size={34}
            className="followups-spin"
          />

          <h2>
            Loading follow-ups
          </h2>

          <p>
            Fetching real CRM
            follow-up data.
          </p>

        </section>
      ) : visibleFollowUps.length ===
        0 ? (
        <section className="followups-empty">

          <CalendarDays
            size={42}
          />

          <h2>
            No follow-ups found
          </h2>

          <p>
            Schedule your first
            customer follow-up.
          </p>

          <button
            type="button"
            className="followups-primary-button"
            onClick={
              openCreateModal
            }
          >
            <Plus
              size={17}
            />

            Create follow-up
          </button>

        </section>
      ) : (
        <section className="followups-grid">

          {visibleFollowUps.map(
            (
              followUp,
            ) => {
              const customer =
                customerMap.get(
                  followUp.customer_id,
                );

              const overdue =
                isOverdue(
                  followUp,
                );

              return (
                <article
                  key={
                    followUp.id
                  }
                  className="followup-card"
                >

                  <header>

                    <div className="followup-person">

                      <span className="followup-avatar">
                        <UserRound
                          size={20}
                        />
                      </span>

                      <div>
                        <h3>
                          {customer
                            ?.full_name ||
                            `Customer #${followUp.customer_id}`}
                        </h3>

                        <p>
                          {customer
                            ?.company ||
                            customer
                              ?.email ||
                            "SmartTap Customer"}
                        </p>
                      </div>

                    </div>

                    <span
                      className={`followup-status ${
                        overdue
                          ? "followup-status-overdue"
                          : `followup-status-${followUp.status.toLowerCase()}`
                      }`}
                    >
                      {overdue
                        ? "Overdue"
                        : followUp.status}
                    </span>

                  </header>

                  <section className="followup-datetime">

                    <div>
                      <CalendarDays
                        size={17}
                      />

                      <span>
                        {formatDate(
                          followUp.followup_date,
                        )}
                      </span>
                    </div>

                    <div>
                      <Clock3
                        size={17}
                      />

                      <span>
                        {formatTime(
                          followUp.followup_time,
                        )}
                      </span>
                    </div>

                  </section>

                  <section className="followup-info">

                    <div>
                      <span>
                        Priority
                      </span>

                      <strong
                        className={`followup-priority followup-priority-${followUp.priority.toLowerCase()}`}
                      >
                        {
                          followUp.priority
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        Assigned to
                      </span>

                      <strong>
                        {followUp.assigned_to ||
                          "Unassigned"}
                      </strong>
                    </div>

                  </section>

                  {followUp.remarks && (
                    <div className="followup-remarks">
                      {
                        followUp.remarks
                      }
                    </div>
                  )}

                  <footer>

                    {followUp.status.toLowerCase() !==
                      "completed" && (
                      <button
                        type="button"
                        className="followup-complete-button"
                        onClick={() =>
                          void markCompleted(
                            followUp,
                          )
                        }
                      >
                        <CheckCircle2
                          size={16}
                        />

                        Complete
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        openEditModal(
                          followUp,
                        )
                      }
                    >
                      <Edit3
                        size={16}
                      />

                      Edit
                    </button>

                    <button
                      type="button"
                      className="followup-delete-button"
                      onClick={() =>
                        void removeFollowUp(
                          followUp,
                        )
                      }
                    >
                      <Trash2
                        size={16}
                      />

                      Delete
                    </button>

                  </footer>

                </article>
              );
            },
          )}

        </section>
      )}

      {/* ===================================================
          MODAL
      =================================================== */}

      {showModal && (
        <div
          className="followups-modal-backdrop"
          onMouseDown={
            closeModal
          }
        >

          <section
            className="followups-modal"
            onMouseDown={(
              event,
            ) =>
              event.stopPropagation()
            }
          >

            <header>

              <div>
                <span>
                  SMARTTAP CRM
                </span>

                <h2>
                  {editingFollowUp
                    ? "Edit follow-up"
                    : "Schedule follow-up"}
                </h2>
              </div>

              <button
                type="button"
                onClick={
                  closeModal
                }
              >
                <X
                  size={20}
                />
              </button>

            </header>

            <form
              onSubmit={
                handleSubmit
              }
            >

              {error && (
                <div className="followups-error">
                  <AlertCircle
                    size={18}
                  />

                  {error}
                </div>
              )}

              <div className="followups-form-grid">

                <label className="followups-field followups-field-full">
                  <span>
                    Customer *
                  </span>

                  <select
                    required
                    disabled={
                      Boolean(
                        editingFollowUp,
                      )
                    }
                    value={
                      form.customer_id
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          customer_id:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                  >
                    <option value="">
                      Select customer
                    </option>

                    {customers.map(
                      (
                        customer,
                      ) => (
                        <option
                          key={
                            customer.id
                          }
                          value={
                            customer.id
                          }
                        >
                          {
                            customer.full_name
                          }
                          {customer.company
                            ? ` — ${customer.company}`
                            : ""}
                        </option>
                      ),
                    )}
                  </select>
                </label>

                <label className="followups-field">
                  <span>
                    Follow-up date *
                  </span>

                  <input
                    type="date"
                    required
                    value={
                      form.followup_date
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          followup_date:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                  />
                </label>

                <label className="followups-field">
                  <span>
                    Follow-up time *
                  </span>

                  <input
                    type="time"
                    required
                    value={
                      form.followup_time
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          followup_time:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                  />
                </label>

                <label className="followups-field">
                  <span>
                    Priority
                  </span>

                  <select
                    value={
                      form.priority
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          priority:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                  >
                    <option value="Low">
                      Low
                    </option>

                    <option value="Medium">
                      Medium
                    </option>

                    <option value="High">
                      High
                    </option>
                  </select>
                </label>

                <label className="followups-field">
                  <span>
                    Status
                  </span>

                  <select
                    value={
                      form.status
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          status:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                  >
                    <option value="Pending">
                      Pending
                    </option>

                    <option value="Completed">
                      Completed
                    </option>
                  </select>
                </label>

                <label className="followups-field followups-field-full">
                  <span>
                    Assigned to
                  </span>

                  <input
                    value={
                      form.assigned_to
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          assigned_to:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    placeholder="Example: Arulkumar"
                  />
                </label>

                <label className="followups-field followups-field-full">
                  <span>
                    Remarks
                  </span>

                  <textarea
                    rows={4}
                    value={
                      form.remarks
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          remarks:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    placeholder="Add follow-up notes..."
                  />
                </label>

              </div>

              <footer>

                <button
                  type="button"
                  className="followups-secondary-button"
                  disabled={
                    saving
                  }
                  onClick={
                    closeModal
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="followups-primary-button"
                  disabled={
                    saving
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingFollowUp
                      ? "Save changes"
                      : "Schedule follow-up"}
                </button>

              </footer>

            </form>

          </section>

        </div>
      )}

    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  text,
  icon,
}: {
  label: string;
  value: number;
  text: string;
  icon:
    React.ReactNode;
}) {
  return (
    <article className="followups-stat-card">

      <span>
        {icon}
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
  );
}