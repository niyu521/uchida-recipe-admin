import type { ReactNode } from "react";
import { webPeriods, type WebPeriod } from "@/lib/analytics/types";

const updatedFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit",
});

export function PageHeading({ title, actions }: { title: string; actions: ReactNode }) {
  return <div className="page-heading"><h1>{title}</h1>{actions}</div>;
}

export function AnalyticsToolbar({ days, onPeriodChange, fetchedAt, children }: {
  days: WebPeriod;
  onPeriodChange: (days: WebPeriod) => void;
  fetchedAt?: string;
  children?: ReactNode;
}) {
  return (
    <div className="web-analytics-toolbar">
      <span className="web-property-name">打田漬物 レシピサイト <small>仮データ</small></span>
      <div className="web-periods" role="group" aria-label="集計期間">
        {webPeriods.map((period) => (
          <button key={period} type="button" className={days === period ? "is-selected" : ""} aria-pressed={days === period} onClick={() => onPeriodChange(period)}>
            過去{period}日間
          </button>
        ))}
      </div>
      {fetchedAt && <time className="web-updated" dateTime={fetchedAt}>更新 {updatedFormat.format(new Date(fetchedAt))}</time>}
      {children}
    </div>
  );
}
