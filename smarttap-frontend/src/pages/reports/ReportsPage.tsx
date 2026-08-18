import {
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Download,
  Eye,
  FileText,
  LineChart,
  QrCode,
  RefreshCw,
  Save,
  Sparkles,
  TrendingUp,
  UserRoundPlus,
  UsersRound,
  Wifi,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import toast from "react-hot-toast";
import { jsPDF } from "jspdf";

import {
  getAppointmentReport,
  getCustomerReport,
  getDashboardReport,
  getFollowupReport,
  getLeadReport,
  getSourceReport,
  type AppointmentReport,
  type CustomerReport,
  type DashboardReport,
  type FollowupReport,
  type LeadReport,
  type SourceReportItem,
} from "../../services/api/reportApi";

import "./ReportsPage.css";

type DateRange =
  | "today"
  | "7days"
  | "30days"
  | "90days"
  | "year";

type CardScope =
  | "all"
  | "founder"
  | "sales"
  | "marketing"
  | "hr";

type ExportFormat =
  | "pdf"
  | "excel"
  | "csv";

type MetricKey =
  | "revenue"
  | "customers"
  | "leads"
  | "conversion"
  | "views"
  | "qr"
  | "nfc";

type MetricItem = {
  id: MetricKey;
  label: string;
  value: string;
  trend: string;
  text: string;
  icon:
    | typeof CircleDollarSign
    | typeof UsersRound
    | typeof UserRoundPlus
    | typeof TrendingUp
    | typeof Eye
    | typeof QrCode
    | typeof Wifi;
};

type SavedReport = {
  id: string;
  name: string;
  period: string;
  scope: string;
  createdAt: string;
  metrics: MetricKey[];
};

const STORAGE_KEY =
  "smarttap.saved-reports.v4";

const DATE_OPTIONS: Array<{
  value: DateRange;
  label: string;
}> = [
  {
    value: "today",
    label: "Today",
  },
  {
    value: "7days",
    label: "Last 7 days",
  },
  {
    value: "30days",
    label: "Last 30 days",
  },
  {
    value: "90days",
    label: "Last 90 days",
  },
  {
    value: "year",
    label: "This year",
  },
];

const CARD_OPTIONS: Array<{
  value: CardScope;
  label: string;
}> = [
  {
    value: "all",
    label: "All smart cards",
  },
  {
    value: "founder",
    label: "Founder Card",
  },
  {
    value: "sales",
    label: "Sales Card",
  },
  {
    value: "marketing",
    label: "Marketing Card",
  },
  {
    value: "hr",
    label: "HR Card",
  },
];

const EXPORT_OPTIONS: Array<{
  value: ExportFormat;
  label: string;
}> = [
  {
    value: "pdf",
    label: "PDF report",
  },
  {
    value: "excel",
    label: "Excel workbook",
  },
  {
    value: "csv",
    label: "CSV data",
  },
];

function formatNumber(
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
  ).format(value || 0);
}

function formatPercent(
  value: number,
): string {
  return `${Number(
    value || 0,
  ).toFixed(1)}%`;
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
    },
  ).format(value || 0);
}

function formatDate(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
    },
  ).format(
    new Date(value),
  );
}

function createId(): string {
  return `report-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function readSavedReports():
SavedReport[] {
  try {
    const raw =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!raw) {
      return [];
    }

    const parsed: unknown =
      JSON.parse(raw);

    return Array.isArray(parsed)
      ? (parsed as SavedReport[])
      : [];
  } catch {
    return [];
  }
}

function writeSavedReports(
  reports: SavedReport[],
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(reports),
  );
}

function downloadBlob(
  data: BlobPart,
  fileName: string,
  mimeType: string,
): void {
  const blob =
    new Blob(
      [data],
      {
        type: mimeType,
      },
    );

  const url =
    URL.createObjectURL(
      blob,
    );

  const anchor =
    document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;

  document.body.appendChild(
    anchor,
  );

  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

export function ReportsPage() {
  const [
    dateRange,
    setDateRange,
  ] =
    useState<DateRange>(
      "30days",
    );

  const [
    cardScope,
    setCardScope,
  ] =
    useState<CardScope>(
      "all",
    );

  const [
    exportFormat,
    setExportFormat,
  ] =
    useState<ExportFormat>(
      "pdf",
    );

  const [
    dashboard,
    setDashboard,
  ] =
    useState<DashboardReport | null>(
      null,
    );

  const [
    leadReport,
    setLeadReport,
  ] =
    useState<LeadReport | null>(
      null,
    );

  const [
    customerReport,
    setCustomerReport,
  ] =
    useState<CustomerReport | null>(
      null,
    );

  const [
    appointmentReport,
    setAppointmentReport,
  ] =
    useState<AppointmentReport | null>(
      null,
    );

  const [
    followupReport,
    setFollowupReport,
  ] =
    useState<FollowupReport | null>(
      null,
    );

  const [
    sourceReport,
    setSourceReport,
  ] =
    useState<SourceReportItem[]>(
      [],
    );

  const [
    savedReports,
    setSavedReports,
  ] =
    useState<SavedReport[]>(
      [],
    );

  const [
    isLoading,
    setIsLoading,
  ] =
    useState(true);

  const [
    isRefreshing,
    setIsRefreshing,
  ] =
    useState(false);

  const dateLabel =
    useMemo(
      () =>
        DATE_OPTIONS.find(
          (option) =>
            option.value ===
            dateRange,
        )?.label ||
        "Last 30 days",
      [dateRange],
    );

  const cardLabel =
    useMemo(
      () =>
        CARD_OPTIONS.find(
          (option) =>
            option.value ===
            cardScope,
        )?.label ||
        "All smart cards",
      [cardScope],
    );

  const loadReports =
    async (
      showSuccess = false,
    ) => {
      try {
        const [
          dashboardData,
          leadsData,
          customersData,
          appointmentsData,
          followupsData,
          sourcesData,
        ] =
          await Promise.all([
            getDashboardReport(),
            getLeadReport(),
            getCustomerReport(),
            getAppointmentReport(),
            getFollowupReport(),
            getSourceReport(),
          ]);

        setDashboard(
          dashboardData,
        );

        setLeadReport(
          leadsData,
        );

        setCustomerReport(
          customersData,
        );

        setAppointmentReport(
          appointmentsData,
        );

        setFollowupReport(
          followupsData,
        );

        setSourceReport(
          sourcesData,
        );

        if (showSuccess) {
          toast.success(
            "Reports refreshed from backend.",
          );
        }
      } catch (error) {
        console.error(
          "Unable to load reports:",
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load reports.",
        );
      }
    };

  useEffect(() => {
    const run =
      async () => {
        setIsLoading(true);

        setSavedReports(
          readSavedReports(),
        );

        await loadReports();

        setIsLoading(false);
      };

    void run();
  }, []);

  const metrics =
    useMemo<MetricItem[]>(
      () => [
        {
          id: "revenue",
          label: "Revenue",
          value:
            formatCurrency(
              dashboard
                ?.total_revenue ||
                0,
            ),
          trend: "Live",
          text:
            "Recorded customer value",
          icon:
            CircleDollarSign,
        },
        {
          id: "customers",
          label: "Customers",
          value:
            formatNumber(
              dashboard
                ?.total_customers ||
                0,
            ),
          trend:
            `${formatNumber(
              dashboard
                ?.active_customers ||
                0,
            )} active`,
          text:
            "Customer relationships",
          icon:
            UsersRound,
        },
        {
          id: "leads",
          label:
            "Qualified leads",
          value:
            formatNumber(
              dashboard
                ?.qualified_leads ||
                0,
            ),
          trend:
            `${formatNumber(
              dashboard
                ?.total_leads ||
                0,
            )} total`,
          text:
            "Sales opportunities",
          icon:
            UserRoundPlus,
        },
        {
          id:
            "conversion",
          label:
            "Conversion",
          value:
            formatPercent(
              dashboard
                ?.conversion_rate ||
                0,
            ),
          trend:
            `${formatNumber(
              dashboard
                ?.converted_leads ||
                0,
            )} converted`,
          text:
            "Lead-to-customer rate",
          icon:
            TrendingUp,
        },
        {
          id: "views",
          label:
            "Profile views",
          value:
            formatNumber(
              dashboard
                ?.total_views ||
                0,
            ),
          trend:
            `${formatNumber(
              dashboard
                ?.total_shares ||
                0,
            )} shares`,
          text:
            "Public profile visits",
          icon:
            Eye,
        },
        {
          id: "qr",
          label:
            "QR scans",
          value:
            formatNumber(
              dashboard
                ?.total_qr_scans ||
                0,
            ),
          trend: "Live",
          text:
            "Dynamic QR activity",
          icon:
            QrCode,
        },
        {
          id: "nfc",
          label:
            "NFC taps",
          value:
            formatNumber(
              dashboard
                ?.total_nfc_taps ||
                0,
            ),
          trend: "Live",
          text:
            "Physical card interactions",
          icon:
            Wifi,
        },
      ],
      [dashboard],
    );

  const topCards =
    dashboard?.top_cards ||
    [];

  const highestCardScore =
    Math.max(
      1,
      ...topCards.map(
        (card) =>
          card.score || 0,
      ),
    );

  const maxSourceCount =
    Math.max(
      1,
      ...sourceReport.map(
        (item) =>
          item.count || 0,
      ),
    );

  const handleRefresh =
    async () => {
      try {
        setIsRefreshing(
          true,
        );

        await loadReports(
          true,
        );
      } finally {
        setIsRefreshing(
          false,
        );
      }
    };

  const saveCurrentReport =
    () => {
      const report: SavedReport = {
        id: createId(),
        name:
          `${dateLabel} Business Report`,
        period: dateLabel,
        scope: cardLabel,
        createdAt:
          new Date().toISOString(),
        metrics:
          metrics.map(
            (metric) =>
              metric.id,
          ),
      };

      const next = [
        report,
        ...savedReports,
      ];

      setSavedReports(next);
      writeSavedReports(next);

      toast.success(
        "Report snapshot saved.",
      );
    };

  const exportCsv =
    () => {
      const rows = [
        [
          "Metric",
          "Value",
          "Status",
          "Description",
        ],
        ...metrics.map(
          (metric) => [
            metric.label,
            metric.value,
            metric.trend,
            metric.text,
          ],
        ),
      ];

      const csv =
        rows
          .map((row) =>
            row
              .map(
                (cell) =>
                  `"${String(
                    cell,
                  ).replace(
                    /"/g,
                    '""',
                  )}"`,
              )
              .join(","),
          )
          .join("\n");

      downloadBlob(
        csv,
        "SmartTap-Business-Report.csv",
        "text/csv;charset=utf-8",
      );
    };

  const exportExcel =
    () => {
      const rows = [
        [
          "Metric",
          "Value",
          "Status",
          "Description",
        ],
        ...metrics.map(
          (metric) => [
            metric.label,
            metric.value,
            metric.trend,
            metric.text,
          ],
        ),
      ];

      const content =
        rows
          .map(
            (row) =>
              row.join("\t"),
          )
          .join("\n");

      downloadBlob(
        content,
        "SmartTap-Business-Report.xls",
        "application/vnd.ms-excel;charset=utf-8",
      );
    };

  const exportPdf =
    () => {
      const document =
        new jsPDF({
          orientation:
            "portrait",
          unit: "mm",
          format: "a4",
        });

      document.setFont(
        "helvetica",
        "bold",
      );

      document.setFontSize(
        22,
      );

      document.text(
        "SmartTap Business Report",
        16,
        20,
      );

      document.setFont(
        "helvetica",
        "normal",
      );

      document.setFontSize(
        10,
      );

      document.text(
        `${dateLabel} | ${cardLabel}`,
        16,
        28,
      );

      document.text(
        `Generated: ${new Date().toLocaleString(
          "en-IN",
        )}`,
        16,
        34,
      );

      let y = 48;

      metrics.forEach(
        (metric) => {
          document.setFont(
            "helvetica",
            "bold",
          );

          document.setFontSize(
            10,
          );

          document.text(
            metric.label,
            16,
            y,
          );

          document.setFontSize(
            14,
          );

          document.text(
            metric.value.replace(
              "₹",
              "Rs. ",
            ),
            70,
            y,
          );

          document.setFont(
            "helvetica",
            "normal",
          );

          document.setFontSize(
            9,
          );

          document.text(
            metric.text,
            16,
            y + 6,
          );

          y += 18;
        },
      );

      if (
        topCards.length > 0
      ) {
        y += 4;

        document.setFont(
          "helvetica",
          "bold",
        );

        document.setFontSize(
          13,
        );

        document.text(
          "Top Performing Cards",
          16,
          y,
        );

        y += 9;

        topCards.forEach(
          (
            card,
            index,
          ) => {
            document.setFontSize(
              9,
            );

            document.text(
              `${index + 1}. ${card.card_name} - ${card.views} views, ${card.interactions} interactions`,
              16,
              y,
            );

            y += 7;
          },
        );
      }

      document.save(
        "SmartTap-Business-Report.pdf",
      );
    };

  const handleExport =
    () => {
      if (
        exportFormat ===
        "pdf"
      ) {
        exportPdf();

        toast.success(
          "PDF report downloaded.",
        );

        return;
      }

      if (
        exportFormat ===
        "excel"
      ) {
        exportExcel();

        toast.success(
          "Excel report downloaded.",
        );

        return;
      }

      exportCsv();

      toast.success(
        "CSV report downloaded.",
      );
    };

  return (
    <div className="dashboard-page st-reports">
      <header className="st-reports__hero">
        <div className="st-reports__hero-copy">
          <span className="st-reports__eyebrow">
            <Sparkles
              size={15}
            />
            SmartTap report intelligence
          </span>

          <h1>
            Business Reports
          </h1>

          <p>
            Create executive-ready reports,
            understand engagement and
            conversion, compare SmartTap
            cards and export real business
            insights from your backend data.
          </p>

          <div className="st-reports__hero-actions">
            <button
              type="button"
              className="st-reports__primary-action"
              onClick={
                saveCurrentReport
              }
            >
              <FileText
                size={18}
              />
              Generate report
            </button>

            <button
              type="button"
              className="st-reports__secondary-action"
              disabled={
                isRefreshing
              }
              onClick={() =>
                void handleRefresh()
              }
            >
              <RefreshCw
                size={18}
                className={
                  isRefreshing
                    ? "st-reports__spin"
                    : ""
                }
              />
              {isRefreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>
          </div>
        </div>

        <div className="st-reports__hero-visual">
          <span className="st-reports__hero-glow" />

          <article className="st-reports__hero-report">
            <header>
              <span>
                <BarChart3
                  size={22}
                />
              </span>

              <div>
                <small>
                  Executive report
                </small>

                <strong>
                  Growth overview
                </strong>
              </div>

              <b>
                Live
              </b>
            </header>

            <div className="st-reports__hero-chart">
              {topCards.length >
              0 ? (
                topCards
                  .slice(
                    0,
                    8,
                  )
                  .map(
                    (
                      card,
                    ) => (
                      <i
                        key={
                          card.id
                        }
                        style={{
                          height:
                            `${Math.max(
                              18,
                              (card.score /
                                highestCardScore) *
                                100,
                            )}%`,
                        }}
                        title={`${card.card_name}: ${card.score}`}
                      />
                    ),
                  )
              ) : (
                [
                  18,
                  18,
                  18,
                  18,
                  18,
                  18,
                  18,
                  18,
                ].map(
                  (
                    height,
                    index,
                  ) => (
                    <i
                      key={
                        index
                      }
                      style={{
                        height:
                          `${height}%`,
                      }}
                    />
                  ),
                )
              )}
            </div>

            <footer>
              <div>
                <small>
                  Revenue
                </small>

                <strong>
                  {formatCurrency(
                    dashboard
                      ?.total_revenue ||
                      0,
                  )}
                </strong>
              </div>

              <div>
                <small>
                  Conversion
                </small>

                <strong>
                  {formatPercent(
                    dashboard
                      ?.conversion_rate ||
                      0,
                  )}
                </strong>
              </div>
            </footer>
          </article>

          <article className="st-reports__hero-chip st-reports__hero-chip--customers">
            <UsersRound
              size={18}
            />

            <div>
              <strong>
                {formatNumber(
                  dashboard
                    ?.total_customers ||
                    0,
                )}
              </strong>

              <small>
                Customers
              </small>
            </div>
          </article>

          <article className="st-reports__hero-chip st-reports__hero-chip--views">
            <Eye
              size={18}
            />

            <div>
              <strong>
                {formatNumber(
                  dashboard
                    ?.total_views ||
                    0,
                )}
              </strong>

              <small>
                Views
              </small>
            </div>
          </article>
        </div>
      </header>

      <section className="st-reports__toolbar">
        <label>
          <CalendarDays
            size={18}
          />

          <div>
            <small>
              Date range
            </small>

            <select
              value={
                dateRange
              }
              onChange={(
                event,
              ) =>
                setDateRange(
                  event
                    .target
                    .value as DateRange,
                )
              }
            >
              {DATE_OPTIONS.map(
                (
                  option,
                ) => (
                  <option
                    key={
                      option.value
                    }
                    value={
                      option.value
                    }
                  >
                    {
                      option.label
                    }
                  </option>
                ),
              )}
            </select>
          </div>

          <ChevronDown
            size={17}
          />
        </label>

        <label>
          <BarChart3
            size={18}
          />

          <div>
            <small>
              Card scope
            </small>

            <select
              value={
                cardScope
              }
              onChange={(
                event,
              ) =>
                setCardScope(
                  event
                    .target
                    .value as CardScope,
                )
              }
            >
              {CARD_OPTIONS.map(
                (
                  option,
                ) => (
                  <option
                    key={
                      option.value
                    }
                    value={
                      option.value
                    }
                  >
                    {
                      option.label
                    }
                  </option>
                ),
              )}
            </select>
          </div>

          <ChevronDown
            size={17}
          />
        </label>

        <label>
          <Download
            size={18}
          />

          <div>
            <small>
              Export format
            </small>

            <select
              value={
                exportFormat
              }
              onChange={(
                event,
              ) =>
                setExportFormat(
                  event
                    .target
                    .value as ExportFormat,
                )
              }
            >
              {EXPORT_OPTIONS.map(
                (
                  option,
                ) => (
                  <option
                    key={
                      option.value
                    }
                    value={
                      option.value
                    }
                  >
                    {
                      option.label
                    }
                  </option>
                ),
              )}
            </select>
          </div>

          <ChevronDown
            size={17}
          />
        </label>

        <button
          type="button"
          className="st-reports__toolbar-save"
          onClick={
            saveCurrentReport
          }
        >
          <Save
            size={18}
          />
          Save report
        </button>

        <button
          type="button"
          className="st-reports__toolbar-export"
          onClick={
            handleExport
          }
        >
          <Download
            size={18}
          />
          Export{" "}
          {exportFormat.toUpperCase()}
        </button>
      </section>

      {isLoading ? (
        <section className="st-reports__panel">
          <div
            style={{
              padding:
                "48px 24px",
              textAlign:
                "center",
            }}
          >
            <RefreshCw
              size={28}
              className="st-reports__spin"
            />

            <h2>
              Loading real report data...
            </h2>

            <p>
              Reading customers, leads,
              SmartTap cards and analytics
              from the backend.
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="st-reports__metric-grid">
            {metrics.map(
              (
                metric,
              ) => {
                const Icon =
                  metric.icon;

                return (
                  <article
                    key={
                      metric.id
                    }
                    className={`st-reports__metric-card st-reports__metric-card--${metric.id}`}
                  >
                    <span>
                      <Icon
                        size={22}
                      />
                    </span>

                    <div>
                      <small>
                        {
                          metric.label
                        }
                      </small>

                      <strong>
                        {
                          metric.value
                        }
                      </strong>

                      <p>
                        {
                          metric.text
                        }
                      </p>
                    </div>

                    <b>
                      <TrendingUp
                        size={13}
                      />
                      {
                        metric.trend
                      }
                    </b>
                  </article>
                );
              },
            )}
          </section>

          <section className="st-reports__analytics-grid">
            <article className="st-reports__panel st-reports__revenue-panel">
              <header className="st-reports__panel-header">
                <div>
                  <span>
                    <LineChart
                      size={16}
                    />
                    Executive snapshot
                  </span>

                  <h2>
                    Real CRM performance
                  </h2>

                  <p>
                    Current totals from the
                    SmartTap backend. Historical
                    trend data can be added later
                    with date-grouped report
                    endpoints.
                  </p>
                </div>

                <div className="st-reports__chart-summary">
                  <small>
                    Current revenue
                  </small>

                  <strong>
                    {formatCurrency(
                      dashboard
                        ?.total_revenue ||
                        0,
                    )}
                  </strong>

                  <b>
                    {formatPercent(
                      dashboard
                        ?.conversion_rate ||
                        0,
                    )}{" "}
                    conversion
                  </b>
                </div>
              </header>

              <div
                className="st-reports__revenue-chart"
                style={{
                  display:
                    "grid",
                  gridTemplateColumns:
                    "repeat(4, minmax(0, 1fr))",
                  gap:
                    "16px",
                  alignItems:
                    "stretch",
                }}
              >
                {[
                  [
                    "Active customers",
                    dashboard
                      ?.active_customers ||
                      0,
                  ],
                  [
                    "Qualified leads",
                    dashboard
                      ?.qualified_leads ||
                      0,
                  ],
                  [
                    "Converted leads",
                    dashboard
                      ?.converted_leads ||
                      0,
                  ],
                  [
                    "Active cards",
                    dashboard
                      ?.active_cards ||
                      0,
                  ],
                ].map(
                  ([
                    label,
                    value,
                  ]) => (
                    <div
                      key={
                        String(
                          label,
                        )
                      }
                      style={{
                        padding:
                          "22px",
                        border:
                          "1px solid rgba(108,59,255,.14)",
                        borderRadius:
                          "18px",
                      }}
                    >
                      <small>
                        {
                          label
                        }
                      </small>

                      <strong
                        style={{
                          display:
                            "block",
                          marginTop:
                            "8px",
                          fontSize:
                            "30px",
                        }}
                      >
                        {formatNumber(
                          Number(
                            value,
                          ),
                        )}
                      </strong>
                    </div>
                  ),
                )}
              </div>
            </article>

            <article className="st-reports__panel">
              <header className="st-reports__panel-header">
                <div>
                  <span>
                    <TrendingUp
                      size={16}
                    />
                    Lead pipeline
                  </span>

                  <h2>
                    Opportunity status
                  </h2>

                  <p>
                    Current real lead status
                    counts from MySQL.
                  </p>
                </div>
              </header>

              <div
                style={{
                  display:
                    "grid",
                  gap:
                    "12px",
                  padding:
                    "12px 0",
                }}
              >
                {[
                  [
                    "New",
                    leadReport
                      ?.new ||
                      0,
                  ],
                  [
                    "Contacted",
                    leadReport
                      ?.contacted ||
                      0,
                  ],
                  [
                    "Qualified",
                    leadReport
                      ?.qualified ||
                      0,
                  ],
                  [
                    "Converted",
                    leadReport
                      ?.converted ||
                      0,
                  ],
                ].map(
                  ([
                    label,
                    value,
                  ]) => (
                    <div
                      key={
                        String(
                          label,
                        )
                      }
                      style={{
                        display:
                          "flex",
                        justifyContent:
                          "space-between",
                        alignItems:
                          "center",
                        padding:
                          "14px 16px",
                        borderRadius:
                          "14px",
                        background:
                          "rgba(108,59,255,.05)",
                      }}
                    >
                      <span>
                        {
                          label
                        }
                      </span>

                      <strong>
                        {formatNumber(
                          Number(
                            value,
                          ),
                        )}
                      </strong>
                    </div>
                  ),
                )}
              </div>

              <footer className="st-reports__mini-summary">
                <div>
                  <small>
                    Total leads
                  </small>

                  <strong>
                    {formatNumber(
                      leadReport
                        ?.total ||
                        0,
                    )}
                  </strong>
                </div>

                <div>
                  <small>
                    Conversion
                  </small>

                  <strong>
                    {formatPercent(
                      leadReport
                        ?.conversion_rate ??
                        dashboard
                          ?.conversion_rate ??
                        0,
                    )}
                  </strong>
                </div>
              </footer>
            </article>

            <article className="st-reports__panel">
              <header className="st-reports__panel-header">
                <div>
                  <span>
                    <UsersRound
                      size={16}
                    />
                    Customer mix
                  </span>

                  <h2>
                    Customer relationships
                  </h2>

                  <p>
                    Active, inactive, business
                    and individual customers.
                  </p>
                </div>
              </header>

              <div className="st-reports__donut-layout">
                <div className="st-reports__donut">
                  <strong>
                    {formatNumber(
                      customerReport
                        ?.active ||
                        0,
                    )}
                    <small>
                      active
                    </small>
                  </strong>
                </div>

                <div className="st-reports__donut-list">
                  <span>
                    <i />
                    Total
                    <strong>
                      {formatNumber(
                        customerReport
                          ?.total ||
                          0,
                      )}
                    </strong>
                  </span>

                  <span>
                    <i />
                    Business
                    <strong>
                      {formatNumber(
                        customerReport
                          ?.business ||
                          0,
                      )}
                    </strong>
                  </span>

                  <span>
                    <i />
                    Individual
                    <strong>
                      {formatNumber(
                        customerReport
                          ?.individual ||
                          0,
                      )}
                    </strong>
                  </span>
                </div>
              </div>
            </article>
          </section>

          <section className="st-reports__analytics-grid">
            <article className="st-reports__panel">
              <header className="st-reports__panel-header">
                <div>
                  <span>
                    <BarChart3
                      size={16}
                    />
                    Card performance
                  </span>

                  <h2>
                    Top-performing cards
                  </h2>

                  <p>
                    Ranked using real views and
                    interaction events.
                  </p>
                </div>
              </header>

              {topCards.length ===
              0 ? (
                <div
                  style={{
                    padding:
                      "36px 20px",
                    textAlign:
                      "center",
                  }}
                >
                  <p>
                    No card analytics recorded
                    yet.
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display:
                      "grid",
                    gap:
                      "14px",
                  }}
                >
                  {topCards.map(
                    (
                      card,
                      index,
                    ) => (
                      <div
                        key={
                          card.id
                        }
                        style={{
                          display:
                            "grid",
                          gridTemplateColumns:
                            "42px minmax(0,1fr) auto",
                          gap:
                            "14px",
                          alignItems:
                            "center",
                          padding:
                            "14px",
                          borderRadius:
                            "16px",
                          background:
                            "rgba(108,59,255,.05)",
                        }}
                      >
                        <strong>
                          #
                          {index +
                            1}
                        </strong>

                        <div>
                          <strong>
                            {
                              card.card_name
                            }
                          </strong>

                          <small
                            style={{
                              display:
                                "block",
                            }}
                          >
                            {formatNumber(
                              card.views,
                            )}{" "}
                            views •{" "}
                            {formatNumber(
                              card.interactions,
                            )}{" "}
                            interactions
                          </small>
                        </div>

                        <b>
                          {formatNumber(
                            card.score,
                          )}
                        </b>
                      </div>
                    ),
                  )}
                </div>
              )}
            </article>

            <article className="st-reports__panel">
              <header className="st-reports__panel-header">
                <div>
                  <span>
                    <QrCode
                      size={16}
                    />
                    Lead sources
                  </span>

                  <h2>
                    Acquisition channels
                  </h2>

                  <p>
                    Real source distribution
                    from lead records.
                  </p>
                </div>
              </header>

              {sourceReport.length ===
              0 ? (
                <p>
                  No lead source data yet.
                </p>
              ) : (
                <div
                  style={{
                    display:
                      "grid",
                    gap:
                      "14px",
                  }}
                >
                  {sourceReport.map(
                    (item) => (
                      <div
                        key={
                          item.source
                        }
                      >
                        <div
                          style={{
                            display:
                              "flex",
                            justifyContent:
                              "space-between",
                          }}
                        >
                          <span>
                            {
                              item.source
                            }
                          </span>

                          <strong>
                            {formatNumber(
                              item.count,
                            )}
                          </strong>
                        </div>

                        <div
                          style={{
                            height:
                              "8px",
                            marginTop:
                              "8px",
                            borderRadius:
                              "999px",
                            background:
                              "rgba(108,59,255,.08)",
                            overflow:
                              "hidden",
                          }}
                        >
                          <span
                            style={{
                              display:
                                "block",
                              height:
                                "100%",
                              width:
                                `${Math.max(
                                  4,
                                  (item.count /
                                    maxSourceCount) *
                                    100,
                                )}%`,
                              background:
                                "#6C3BFF",
                            }}
                          />
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </article>

            <article className="st-reports__panel">
              <header className="st-reports__panel-header">
                <div>
                  <span>
                    <CalendarDays
                      size={16}
                    />
                    Operations
                  </span>

                  <h2>
                    Follow-up health
                  </h2>

                  <p>
                    Appointments and follow-up
                    workload.
                  </p>
                </div>
              </header>

              <div
                style={{
                  display:
                    "grid",
                  gap:
                    "12px",
                }}
              >
                {[
                  [
                    "Appointments today",
                    appointmentReport
                      ?.today ||
                      0,
                  ],
                  [
                    "Completed appointments",
                    appointmentReport
                      ?.completed ||
                      0,
                  ],
                  [
                    "Pending appointments",
                    appointmentReport
                      ?.pending ||
                      0,
                  ],
                  [
                    "Pending follow-ups",
                    followupReport
                      ?.pending ||
                      0,
                  ],
                  [
                    "Completed follow-ups",
                    followupReport
                      ?.completed ||
                      0,
                  ],
                  [
                    "Overdue follow-ups",
                    followupReport
                      ?.overdue ||
                      0,
                  ],
                ].map(
                  ([
                    label,
                    value,
                  ]) => (
                    <div
                      key={
                        String(
                          label,
                        )
                      }
                      style={{
                        display:
                          "flex",
                        justifyContent:
                          "space-between",
                        padding:
                          "13px 15px",
                        borderRadius:
                          "14px",
                        background:
                          "rgba(108,59,255,.05)",
                      }}
                    >
                      <span>
                        {
                          label
                        }
                      </span>

                      <strong>
                        {formatNumber(
                          Number(
                            value,
                          ),
                        )}
                      </strong>
                    </div>
                  ),
                )}
              </div>
            </article>
          </section>

          <section className="st-reports__panel">
            <header className="st-reports__panel-header st-reports__saved-header">
              <div>
                <span>
                  <Save
                    size={16}
                  />
                  Saved snapshots
                </span>

                <h2>
                  Saved reports
                </h2>

                <p>
                  Saved report metadata is
                  currently stored in this
                  browser. The report metrics
                  themselves are always read
                  from the backend when you
                  refresh this page.
                </p>
              </div>

              <button
                type="button"
                className="st-reports__saved-save-button"
                onClick={saveCurrentReport}
              >
                <Save size={17} />
                Save report
              </button>
            </header>

            {savedReports.length ===
            0 ? (
              <div
                style={{
                  padding:
                    "28px 0",
                }}
              >
                <p>
                  No saved report snapshots
                  yet.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display:
                    "grid",
                  gap:
                    "12px",
                }}
              >
                {savedReports
                  .slice(
                    0,
                    8,
                  )
                  .map(
                    (report) => (
                      <div
                        key={
                          report.id
                        }
                        style={{
                          display:
                            "flex",
                          justifyContent:
                            "space-between",
                          alignItems:
                            "center",
                          gap:
                            "18px",
                          padding:
                            "15px 16px",
                          borderRadius:
                            "16px",
                          background:
                            "rgba(108,59,255,.05)",
                        }}
                      >
                        <div>
                          <strong>
                            {
                              report.name
                            }
                          </strong>

                          <small
                            style={{
                              display:
                                "block",
                              marginTop:
                                "4px",
                            }}
                          >
                            {
                              report.period
                            }{" "}
                            •{" "}
                            {
                              report.scope
                            }{" "}
                            •{" "}
                            {formatDate(
                              report.createdAt,
                            )}
                          </small>
                        </div>

                        <span>
                          <Check
                            size={18}
                          />
                        </span>
                      </div>
                    ),
                  )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
