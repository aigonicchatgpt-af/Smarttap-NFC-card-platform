import {
  BarChart3,
  Smartphone,
  TrendingUp,
  UsersRound,
} from "lucide-react";

import type {
  QrItem,
} from "../../pages/qr/qrTypes";

type QrAnalyticsProps = {
  item: QrItem;
};

export function QrAnalytics({
  item,
}: QrAnalyticsProps) {
  const deviceRows = [
    {
      label: "Mobile",
      value: 72,
      icon: Smartphone,
    },
    {
      label: "Desktop",
      value: 19,
      icon: BarChart3,
    },
    {
      label: "Tablet",
      value: 9,
      icon: UsersRound,
    },
  ];

  return (
    <section className="qr-analytics">
      <header>
        <span>
          <TrendingUp
            size={20}
          />
        </span>

        <div>
          <small>
            Live analytics
          </small>

          <h3>
            Scan performance
          </h3>
        </div>
      </header>

      <div className="qr-analytics__summary">
        <article>
          <small>
            Total scans
          </small>

          <strong>
            {item.scans.toLocaleString(
              "en-IN",
            )}
          </strong>
        </article>

        <article>
          <small>
            Today
          </small>

          <strong>
            {item.todayScans}
          </strong>
        </article>

        <article>
          <small>
            Conversion
          </small>

          <strong>
            68.4%
          </strong>
        </article>
      </div>

      <div className="qr-analytics__bars">
        {deviceRows.map(
          ({
            label,
            value,
            icon: Icon,
          }) => (
            <article
              key={label}
            >
              <div>
                <span>
                  <Icon size={16} />
                  {label}
                </span>

                <strong>
                  {value}%
                </strong>
              </div>

              <i>
                <span
                  style={{
                    width:
                      `${value}%`,
                  }}
                />
              </i>
            </article>
          ),
        )}
      </div>
    </section>
  );
}