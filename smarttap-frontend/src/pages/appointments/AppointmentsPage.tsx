import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  CalendarDays,
  Clock3,
  Search,
  Plus,

  Mail,
  Phone,
  FileText,
  CheckCircle2,
  XCircle,
  Trash2,
  Pencil,
  RefreshCw,
  CalendarCheck,
  CalendarClock,
  Users,
  X,
  AlertCircle,
} from "lucide-react";

import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  type BackendAppointment,
  type CreateAppointmentPayload,
} from "../../services/api/appointmentApi";

import {
  getLeads,
  type BackendLead,
} from "../../services/api/leadApi";

import "./AppointmentsPage.css";

/* =========================================================
   TYPES
========================================================= */

type FilterStatus =
  | "All"
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

type AppointmentForm = {
  card_id: string;
  lead_id: string;
  full_name: string;
  email: string;
  phone: string;
  meeting_date: string;
  meeting_time: string;
  purpose: string;
};

const EMPTY_FORM: AppointmentForm = {
  card_id: "",
  lead_id: "",
  full_name: "",
  email: "",
  phone: "",
  meeting_date: "",
  meeting_time: "",
  purpose: "",
};

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string) {
  if (!value) return "—";

  const parts = value.split(":");

  if (parts.length < 2) return value;

  const date = new Date();

  date.setHours(
    Number(parts[0]),
    Number(parts[1]),
    0,
    0,
  );

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(
    now.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    now.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

/* =========================================================
   PAGE
========================================================= */

export default function AppointmentsPage() {
  const [appointments, setAppointments] =
    useState<BackendAppointment[]>([]);

  const [leads, setLeads] =
    useState<BackendLead[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<FilterStatus>("All");

  const [showModal, setShowModal] =
    useState(false);

  const [editingAppointment, setEditingAppointment] =
    useState<BackendAppointment | null>(null);

  const [form, setForm] =
    useState<AppointmentForm>(EMPTY_FORM);

  /* =======================================================
     LOAD
  ======================================================= */

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [appointmentData, leadData] =
        await Promise.all([
          getAppointments(),
          getLeads(),
        ]);

      setAppointments(appointmentData);
      setLeads(leadData);
    } catch (err) {
      console.error(
        "Appointment loading error:",
        err,
      );

      setError(
        getErrorMessage(err),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initializeData = async () => {
      await loadData();
    };
    void initializeData();
  }, []);

  /* =======================================================
     STATS
  ======================================================= */

  const today = getToday();

  const stats = useMemo(() => {
    const total = appointments.length;

    const todayMeetings =
      appointments.filter(
        (item) =>
          item.meeting_date === today &&
          item.status !== "Cancelled",
      ).length;

    const pending =
      appointments.filter(
        (item) =>
          item.status.toLowerCase() ===
          "pending",
      ).length;

    const completed =
      appointments.filter(
        (item) =>
          item.status.toLowerCase() ===
          "completed",
      ).length;

    return {
      total,
      todayMeetings,
      pending,
      completed,
    };
  }, [appointments, today]);

  /* =======================================================
     FILTER
  ======================================================= */

  const filteredAppointments =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return [...appointments]
        .filter((appointment) => {
          if (
            statusFilter !== "All" &&
            appointment.status.toLowerCase() !==
              statusFilter.toLowerCase()
          ) {
            return false;
          }

          if (!query) return true;

          return [
            appointment.full_name,
            appointment.email,
            appointment.phone,
            appointment.purpose,
            appointment.status,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value)
                .toLowerCase()
                .includes(query),
            );
        })
        .sort((a, b) => {
          const first =
            new Date(
              `${a.meeting_date}T${a.meeting_time}`,
            ).getTime();

          const second =
            new Date(
              `${b.meeting_date}T${b.meeting_time}`,
            ).getTime();

          return first - second;
        });
    }, [
      appointments,
      search,
      statusFilter,
    ]);

  /* =======================================================
     MODAL
  ======================================================= */

  function openCreateModal() {
    setEditingAppointment(null);

    setForm({
      ...EMPTY_FORM,
      meeting_date: today,
    });

    setError("");
    setShowModal(true);
  }

  function openEditModal(
    appointment: BackendAppointment,
  ) {
    setEditingAppointment(
      appointment,
    );

    setForm({
      card_id:
        String(appointment.card_id),

      lead_id:
        appointment.lead_id
          ? String(
              appointment.lead_id,
            )
          : "",

      full_name:
        appointment.full_name,

      email:
        appointment.email ?? "",

      phone:
        appointment.phone ?? "",

      meeting_date:
        appointment.meeting_date,

      meeting_time:
        appointment.meeting_time
          .slice(0, 5),

      purpose:
        appointment.purpose ?? "",
    });

    setError("");
    setShowModal(true);
  }

  function closeModal() {
    if (saving) return;

    setShowModal(false);
    setEditingAppointment(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  /* =======================================================
     LEAD SELECT
  ======================================================= */

  function handleLeadChange(
    leadIdValue: string,
  ) {
    if (!leadIdValue) {
      setForm((previous) => ({
        ...previous,
        lead_id: "",
      }));

      return;
    }

    const leadId =
      Number(leadIdValue);

    const lead =
      leads.find(
        (item) =>
          item.id === leadId,
      );

    if (!lead) return;

    setForm((previous) => ({
      ...previous,

      lead_id:
        String(lead.id),

      card_id:
        String(lead.card_id),

      full_name:
        lead.full_name ?? "",

      email:
        lead.email ?? "",

      phone:
        lead.phone ?? "",
    }));
  }

  /* =======================================================
     SUBMIT
  ======================================================= */

  async function handleSubmit(
    event: FormEvent,
  ) {
    event.preventDefault();

    setError("");

    if (!form.card_id) {
      setError(
        "Card ID is required.",
      );

      return;
    }

    if (!form.full_name.trim()) {
      setError(
        "Customer name is required.",
      );

      return;
    }

    if (!form.meeting_date) {
      setError(
        "Meeting date is required.",
      );

      return;
    }

    if (!form.meeting_time) {
      setError(
        "Meeting time is required.",
      );

      return;
    }

    try {
      setSaving(true);

      if (editingAppointment) {
        const updated =
          await updateAppointment(
            editingAppointment.id,
            {
              full_name:
                form.full_name.trim(),

              email:
                form.email.trim() ||
                null,

              phone:
                form.phone.trim() ||
                null,

              meeting_date:
                form.meeting_date,

              meeting_time:
                form.meeting_time,

              purpose:
                form.purpose.trim() ||
                null,
            },
          );

        setAppointments(
          (previous) =>
            previous.map(
              (appointment) =>
                appointment.id ===
                updated.id
                  ? updated
                  : appointment,
            ),
        );
      } else {
        const payload:
          CreateAppointmentPayload = {
            card_id:
              Number(form.card_id),

            lead_id:
              form.lead_id
                ? Number(
                    form.lead_id,
                  )
                : null,

            full_name:
              form.full_name.trim(),

            email:
              form.email.trim() ||
              null,

            phone:
              form.phone.trim() ||
              null,

            meeting_date:
              form.meeting_date,

            meeting_time:
              form.meeting_time,

            purpose:
              form.purpose.trim() ||
              null,
          };

        const created =
          await createAppointment(
            payload,
          );

        setAppointments(
          (previous) => [
            ...previous,
            created,
          ],
        );
      }

      closeModal();
    } catch (err) {
      console.error(
        "Appointment save error:",
        err,
      );

      setError(
        getErrorMessage(err),
      );
    } finally {
      setSaving(false);
    }
  }

  /* =======================================================
     STATUS UPDATE
  ======================================================= */

  async function changeStatus(
    appointment: BackendAppointment,
    status: string,
  ) {
    try {
      setError("");

      const updated =
        await updateAppointment(
          appointment.id,
          {
            status,
          },
        );

      setAppointments(
        (previous) =>
          previous.map(
            (item) =>
              item.id === updated.id
                ? updated
                : item,
          ),
      );
    } catch (err) {
      setError(
        getErrorMessage(err),
      );
    }
  }

  /* =======================================================
     DELETE
  ======================================================= */

  async function handleDelete(
    appointment: BackendAppointment,
  ) {
    const confirmed =
      window.confirm(
        `Delete appointment for ${appointment.full_name}?`,
      );

    if (!confirmed) return;

    try {
      setError("");

      await deleteAppointment(
        appointment.id,
      );

      setAppointments(
        (previous) =>
          previous.filter(
            (item) =>
              item.id !==
              appointment.id,
          ),
      );
    } catch (err) {
      setError(
        getErrorMessage(err),
      );
    }
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="appointments-page">
      {/* HEADER */}

      <section className="appointments-hero">
        <div>
          <div className="appointments-eyebrow">
            <CalendarCheck size={16} />

            SMARTTAP SCHEDULING
          </div>

          <h1>
            Appointments
          </h1>

          <p>
            Schedule, manage and track
            meetings with your SmartTap
            leads and customers.
          </p>
        </div>

        <div className="appointments-header-actions">
          <button
            className="appointment-secondary-button"
            type="button"
            onClick={() =>
              void loadData()
            }
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="appointment-primary-button"
            type="button"
            onClick={
              openCreateModal
            }
          >
            <Plus size={18} />
            New appointment
          </button>
        </div>
      </section>

      {/* ERROR */}

      {error && !showModal && (
        <div className="appointment-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* STATS */}

      <section className="appointment-stats-grid">
        <StatCard
          title="Total appointments"
          value={stats.total}
          text="All scheduled meetings"
          icon={<CalendarDays />}
        />

        <StatCard
          title="Today"
          value={stats.todayMeetings}
          text="Meetings scheduled today"
          icon={<CalendarClock />}
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          text="Awaiting completion"
          icon={<Clock3 />}
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          text="Successfully completed"
          icon={<CheckCircle2 />}
        />
      </section>

      {/* FILTER BAR */}

      <section className="appointment-toolbar">
        <div className="appointment-search">
          <Search size={20} />

          <input
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value,
              )
            }
            placeholder="Search appointment, person, email or purpose..."
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target
                .value as FilterStatus,
            )
          }
        >
          <option value="All">
            All appointments
          </option>

          <option value="Pending">
            Pending
          </option>

          <option value="Confirmed">
            Confirmed
          </option>

          <option value="Completed">
            Completed
          </option>

          <option value="Cancelled">
            Cancelled
          </option>
        </select>

        <div className="appointment-count">
          {filteredAppointments.length}{" "}
          appointment
          {filteredAppointments.length ===
          1
            ? ""
            : "s"}
        </div>
      </section>

      {/* CONTENT */}

      {loading ? (
        <div className="appointment-state-card">
          <RefreshCw
            className="appointment-spin"
            size={30}
          />

          <h3>
            Loading appointments
          </h3>

          <p>
            Fetching live appointment
            data from SmartTap.
          </p>
        </div>
      ) : filteredAppointments.length ===
        0 ? (
        <div className="appointment-state-card">
          <CalendarDays size={42} />

          <h3>
            No appointments found
          </h3>

          <p>
            Create your first appointment
            or change the current filters.
          </p>

          <button
            className="appointment-primary-button"
            type="button"
            onClick={
              openCreateModal
            }
          >
            <Plus size={18} />
            Create appointment
          </button>
        </div>
      ) : (
        <section className="appointment-list">
          {filteredAppointments.map(
            (appointment) => (
              <AppointmentCard
                key={
                  appointment.id
                }
                appointment={
                  appointment
                }
                onEdit={() =>
                  openEditModal(
                    appointment,
                  )
                }
                onDelete={() =>
                  void handleDelete(
                    appointment,
                  )
                }
                onStatusChange={(
                  status,
                ) =>
                  void changeStatus(
                    appointment,
                    status,
                  )
                }
              />
            ),
          )}
        </section>
      )}

      {/* CREATE / EDIT MODAL */}

      {showModal && (
        <div
          className="appointment-modal-backdrop"
          onMouseDown={
            closeModal
          }
        >
          <div
            className="appointment-modal"
            onMouseDown={(
              event,
            ) =>
              event.stopPropagation()
            }
          >
            <div className="appointment-modal-header">
              <div>
                <span>
                  SMARTTAP CRM
                </span>

                <h2>
                  {editingAppointment
                    ? "Edit appointment"
                    : "New appointment"}
                </h2>
              </div>

              <button
                type="button"
                className="appointment-icon-button"
                onClick={
                  closeModal
                }
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={
                handleSubmit
              }
            >
              {error && (
                <div className="appointment-error">
                  <AlertCircle
                    size={18}
                  />

                  {error}
                </div>
              )}

              {!editingAppointment && (
                <label className="appointment-field appointment-field-full">
                  <span>
                    Connect lead
                  </span>

                  <select
                    value={
                      form.lead_id
                    }
                    onChange={(
                      event,
                    ) =>
                      handleLeadChange(
                        event.target
                          .value,
                      )
                    }
                  >
                    <option value="">
                      No lead selected
                    </option>

                    {leads.map(
                      (lead) => (
                        <option
                          key={
                            lead.id
                          }
                          value={
                            lead.id
                          }
                        >
                          {
                            lead.full_name
                          }
                          {lead.company
                            ? ` — ${lead.company}`
                            : ""}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              )}

              <div className="appointment-form-grid">
                <label className="appointment-field">
                  <span>
                    Card ID *
                  </span>

                  <input
                    type="number"
                    min="1"
                    disabled={
                      Boolean(
                        editingAppointment,
                      )
                    }
                    value={
                      form.card_id
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          card_id:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    required
                  />
                </label>

                <label className="appointment-field">
                  <span>
                    Full name *
                  </span>

                  <input
                    value={
                      form.full_name
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          full_name:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    placeholder="Customer name"
                    required
                  />
                </label>

                <label className="appointment-field">
                  <span>
                    Email
                  </span>

                  <input
                    type="email"
                    value={
                      form.email
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          email:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    placeholder="name@example.com"
                  />
                </label>

                <label className="appointment-field">
                  <span>
                    Phone
                  </span>

                  <input
                    value={
                      form.phone
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          phone:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    placeholder="+91..."
                  />
                </label>

                <label className="appointment-field">
                  <span>
                    Meeting date *
                  </span>

                  <input
                    type="date"
                    value={
                      form.meeting_date
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          meeting_date:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    required
                  />
                </label>

                <label className="appointment-field">
                  <span>
                    Meeting time *
                  </span>

                  <input
                    type="time"
                    value={
                      form.meeting_time
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          meeting_time:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    required
                  />
                </label>

                <label className="appointment-field appointment-field-full">
                  <span>
                    Purpose
                  </span>

                  <textarea
                    rows={4}
                    value={
                      form.purpose
                    }
                    onChange={(
                      event,
                    ) =>
                      setForm(
                        (
                          previous,
                        ) => ({
                          ...previous,
                          purpose:
                            event
                              .target
                              .value,
                        }),
                      )
                    }
                    placeholder="What is this meeting about?"
                  />
                </label>
              </div>

              <div className="appointment-modal-actions">
                <button
                  type="button"
                  className="appointment-secondary-button"
                  onClick={
                    closeModal
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="appointment-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingAppointment
                      ? "Save changes"
                      : "Schedule appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  text,
  icon,
}: {
  title: string;
  value: number;
  text: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="appointment-stat-card">
      <div className="appointment-stat-icon">
        {icon}
      </div>

      <div>
        <span>
          {title}
        </span>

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

/* =========================================================
   APPOINTMENT CARD
========================================================= */

function AppointmentCard({
  appointment,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  appointment: BackendAppointment;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (
    status: string,
  ) => void;
}) {
  const statusClass =
    appointment.status
      .toLowerCase()
      .replace(/\s+/g, "-");

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div className="appointment-person">
          <div className="appointment-avatar">
            {getInitials(
              appointment.full_name,
            ) || "ST"}
          </div>

          <div>
            <h3>
              {
                appointment.full_name
              }
            </h3>

            <div className="appointment-meta">
              Appointment #
              {appointment.id}
            </div>
          </div>
        </div>

        <span
          className={`appointment-status appointment-status-${statusClass}`}
        >
          {appointment.status}
        </span>
      </div>

      <div className="appointment-date-box">
        <div>
          <CalendarDays
            size={18}
          />

          <span>
            {formatDate(
              appointment.meeting_date,
            )}
          </span>
        </div>

        <div>
          <Clock3 size={18} />

          <span>
            {formatTime(
              appointment.meeting_time,
            )}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        {appointment.email && (
          <div>
            <Mail size={16} />

            <span>
              {appointment.email}
            </span>
          </div>
        )}

        {appointment.phone && (
          <div>
            <Phone size={16} />

            <span>
              {appointment.phone}
            </span>
          </div>
        )}

        <div>
          <Users size={16} />

          <span>
            {appointment.lead_id
              ? `Lead #${appointment.lead_id}`
              : "Direct appointment"}
          </span>
        </div>
      </div>

      {appointment.purpose && (
        <div className="appointment-purpose">
          <FileText size={17} />

          <p>
            {appointment.purpose}
          </p>
        </div>
      )}

      <div className="appointment-card-actions">
        {appointment.status !==
          "Completed" && (
          <button
            type="button"
            className="appointment-action-success"
            onClick={() =>
              onStatusChange(
                "Completed",
              )
            }
          >
            <CheckCircle2
              size={16}
            />

            Complete
          </button>
        )}

        {appointment.status !==
          "Cancelled" &&
          appointment.status !==
            "Completed" && (
            <button
              type="button"
              onClick={() =>
                onStatusChange(
                  "Cancelled",
                )
              }
            >
              <XCircle
                size={16}
              />

              Cancel
            </button>
          )}

        <button
          type="button"
          onClick={onEdit}
        >
          <Pencil size={16} />
          Edit
        </button>

        <button
          type="button"
          className="appointment-action-danger"
          onClick={onDelete}
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </article>
  );
}