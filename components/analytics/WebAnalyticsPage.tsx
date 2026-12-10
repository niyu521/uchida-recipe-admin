"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, PieChart, RefreshCw } from "lucide-react";
import { PageHeading, AnalyticsToolbar } from "./AnalyticsControls";
import type { WebAnalyticsItem, WebAnalyticsOverview, WebAnalyticsRow, WebMetric, WebReportKind } from "@/lib/analytics/types";
import { webMetricLabels } from "@/lib/analytics/types";
import { useWebAnalytics } from "./useWebAnalytics";
import { parsePeriod, type WebPeriod } from "@/lib/analytics/types";
import { WebOverviewSkeleton } from "./WebAnalyticsSkeleton";
import { HourlySessionsChart } from "./HourlySessionsChart";

const metricOrder: WebMetric[] = ["activeUsers", "eventCount", "keyEvents", "screenPageViews"];
const formatNumber = (value: number) => value.toLocaleString("ja-JP");

function shortDate(value: string) {
  const match = value.match(/^(\d{4})-?(\d{2})-?(\d{2})$/);
  return match ? `${Number(match[2])}/${Number(match[3])}` : value;
}

function comparison(current: number, previous: number | undefined) {
  if (previous === undefined) return null;
  if (previous === 0) return current === 0 ? "前期間と同じ" : "前期間 0";
  const change = Math.round(((current - previous) / previous) * 100);
  return `${change > 0 ? "+" : ""}${change}%`;
}

function chartPoints(rows: WebAnalyticsRow[], metric: WebMetric, max: number, width: number, height: number) {
  if (!rows.length) return [];
  const left = 28, right = width - 12, top = 12, bottom = height - 27;
  return rows.map((row, index) => ({
    x: left + (rows.length === 1 ? 0 : index / (rows.length - 1)) * (right - left),
    y: bottom - (row[metric] / max) * (bottom - top),
    value: row[metric],
    date: row.date,
  }));
}

function TrendChart({ data, metric }: { data: WebAnalyticsOverview; metric: WebMetric }) {
  const width = 800, height = 254;
  const max = Math.max(1, ...data.daily.map((day) => day[metric]), ...data.previousDaily.map((day) => day[metric]));
  const current = chartPoints(data.daily, metric, max, width, height);
  const previous = chartPoints(data.previousDaily, metric, max, width, height);
  const path = (points: typeof current) => points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const labels = [0, .25, .5, .75, 1];
  return <div className="web-trend-chart">
    <svg role="img" aria-label={`${webMetricLabels[metric]}の日別推移`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      {labels.map((step) => <g key={step}>
        <line x1="28" x2="788" y1={height - 27 - step * (height - 39)} y2={height - 27 - step * (height - 39)} className="web-trend-grid" />
        <text x="24" y={height - 24 - step * (height - 39)} textAnchor="end" className="web-trend-axis">{formatNumber(Math.round(step * max))}</text>
      </g>)}
      {previous.length > 1 && <path d={path(previous)} className="web-trend-previous" />}
      {current.length > 1 && <path d={path(current)} className="web-trend-current" />}
      {current.map((point, index) => <circle key={`${point.date}-${index}`} cx={point.x} cy={point.y} r="7" className="web-trend-hit">
        <title>{`${shortDate(point.date)}：${formatNumber(point.value)}`}</title>
      </circle>)}
      {current.map((point, index) => (index === 0 || index === current.length - 1 || index % Math.max(1, Math.ceil(current.length / 6)) === 0)
        ? <text key={point.date} x={point.x} y={height - 4} textAnchor={index === 0 ? "start" : index === current.length - 1 ? "end" : "middle"} className="web-trend-axis">{shortDate(point.date)}</text>
        : null)}
    </svg>
    <div className="web-chart-legend"><span><i className="web-legend-current" />直近{data.days}日</span><span><i className="web-legend-previous" />前の期間</span></div>
  </div>;
}

function RealtimeCard({ data }: { data: WebAnalyticsOverview["realtime"] }) {
  const minutes = useMemo(() => data?.minutes?.slice().sort((a, b) => b.minuteAgo - a.minuteAgo) || [], [data]);
  const max = Math.max(1, ...minutes.map((minute) => minute.activeUsers));
  const countries = data?.countries || [];
  const countryMax = Math.max(1, ...countries.map((country) => country.value));
  return <section className="web-card web-realtime" aria-labelledby="web-realtime-heading">
    <div className="web-card-head"><h2 id="web-realtime-heading">過去30分のアクティブユーザー</h2><span className="web-live-dot" aria-label="リアルタイムのサンプル" /></div>
    {data ? <>
      <strong className="web-realtime-total">{data.activeUsers === null ? "—" : formatNumber(data.activeUsers)}</strong>
      <p className="web-realtime-caption">1分ごとのユーザー数</p>
      <div className="web-realtime-bars" role="img" aria-label="過去30分の1分ごとのアクティブユーザー数">
        {minutes.length ? minutes.map((minute) => <span key={minute.minuteAgo} style={{ height: `${minute.activeUsers ? Math.max(6, minute.activeUsers / max * 100) : 2}%` }} title={`${minute.minuteAgo}分前：${minute.activeUsers}人`} />) : <span className="web-realtime-bars-empty">データはありません</span>}
      </div>
      <div className="web-realtime-time"><span>30分前</span><span>現在</span></div>
      <div className="web-realtime-country"><span>国</span><span>ユーザー</span></div>
      <MiniList items={countries} max={countryMax} unit="人" empty="現在のアクセスはありません" />
    </> : <div className="web-unavailable">リアルタイムデータを取得できませんでした。</div>}
  </section>;
}

function MiniList({ items, max, unit, empty = "データはありません" }: { items: WebAnalyticsItem[]; max: number; unit: string; empty?: string }) {
  if (!items.length) return <p className="web-list-empty">{empty}</p>;
  return <ol className="web-mini-list">{items.slice(0, 7).map((item, index) => <li key={`${item.label}-${index}`}>
    <div className="web-mini-line"><span title={item.label}>{item.label}{item.path && <small className="web-mini-path">{item.path}</small>}</span><strong>{formatNumber(item.value)}<small className="sr-only">{unit}</small></strong></div>
    <span className="web-mini-track"><span style={{ width: `${Math.max(1, item.value / max * 100)}%` }} /></span>
  </li>)}</ol>;
}

type ChartView = "pie" | "bar";

function PieBreakdown({ items, unit, title }: { items: WebAnalyticsItem[]; unit: string; title: string }) {
  const visible = items.slice(0, 7).filter((item) => item.value > 0);
  const total = visible.reduce((sum, item) => sum + item.value, 0);
  if (!total) return <p className="web-list-empty">データはありません</p>;
  const stops = visible.map((item, index) => {
    const start = visible.slice(0, index).reduce((sum, entry) => sum + entry.value, 0);
    return `var(--web-chart-${index + 1}) ${start / total * 100}% ${(start + item.value) / total * 100}%`;
  });
  return <div className="web-pie-layout">
    <div className="web-pie-chart" role="img" aria-label={`${title}の上位${visible.length}項目の構成比`} style={{ background: `conic-gradient(${stops.join(", ")})` }}>
      <div className="web-pie-hole"><strong>{formatNumber(total)}</strong><span>上位{visible.length}項目</span></div>
    </div>
    <ol className="web-pie-legend">{visible.map((item, index) => <li key={`${item.label}-${index}`}>
      <span className="web-pie-swatch" style={{ background: `var(--web-chart-${index + 1})` }} />
      <span className="web-pie-label" title={item.label}>{item.label}</span>
      <strong>{formatNumber(item.value)}<small>{unit}</small></strong>
      <span className="web-pie-percent">{(item.value / total * 100).toFixed(1)}%</span>
    </li>)}</ol>
  </div>;
}

function RecommendationCard({ title, items, unit, kind, days, defaultView }: { title: string; items: WebAnalyticsItem[]; unit: string; kind?: WebReportKind; days: WebPeriod; defaultView?: ChartView }) {
  const [view, setView] = useState<ChartView>(defaultView || "bar");
  const max = Math.max(1, ...items.map((item) => item.value));
  return <section className="web-card web-recommendation" aria-label={title}>
    <header><h3>{title}</h3><div className="web-recommendation-actions"><span>{unit}</span>{defaultView && <div className="web-chart-switch" role="group" aria-label={`${title}の表示形式`}>
      <button type="button" aria-label="円グラフで表示" title="円グラフ" aria-pressed={view === "pie"} onClick={() => setView("pie")}><PieChart size={16} strokeWidth={1.8} /></button>
      <button type="button" aria-label="棒グラフで表示" title="棒グラフ" aria-pressed={view === "bar"} onClick={() => setView("bar")}><BarChart3 size={16} strokeWidth={1.8} /></button>
    </div>}</div></header>
    {defaultView && view === "pie" ? <PieBreakdown items={items} unit={unit} title={title} /> : <MiniList items={items} max={max} unit={unit} />}
    {kind && <Link className="web-report-link" href={`/analytics/${kind}?days=${days}`}>詳しく見る<ArrowUpRight size={15} aria-hidden="true" /></Link>}
  </section>;
}

export function WebAnalyticsPage() {
  const params = useSearchParams(), router = useRouter(), pathname = usePathname();
  const days = parsePeriod(params.get("days"));
  const { data, loading, error, refresh } = useWebAnalytics(days);
  const [metric, setMetric] = useState<WebMetric>("activeUsers");
  const choosePeriod = (value: WebPeriod) => router.push(`${pathname}?days=${value}`, { scroll: false });
  const metrics = data?.metrics;
  const cards = data?.cards;
  return <section className="web-analytics-page">
    <PageHeading title="アナリティクス" actions={<button type="button" className="button secondary" onClick={refresh} disabled={loading} aria-label="アナリティクスを更新"><RefreshCw size={16} />更新</button>} />
    <AnalyticsToolbar days={days} onPeriodChange={choosePeriod} fetchedAt={data?.fetchedAt} />
    {loading ? <WebOverviewSkeleton /> : null}
    {error ? <div className="web-state" role="alert"><strong>読み込みに失敗しました</strong><p>{error}</p><button type="button" className="button secondary" onClick={refresh}>再読み込み</button></div> : null}
    {data?.configured && metrics && !error && !loading ? <>
      <div className="web-overview-grid">
        <section className="web-card web-trend" aria-label="サイト全体の推移">
          <div className="web-kpi-grid" role="group" aria-label="グラフに表示する指標">
            {metricOrder.map((key) => <button type="button" key={key} aria-pressed={metric === key} className={metric === key ? "web-kpi is-selected" : "web-kpi"} onClick={() => setMetric(key)}>
              <span>{webMetricLabels[key]}</span><strong>{formatNumber(metrics[key])}</strong><small className={metrics[key] > (data.previousMetrics?.[key] ?? metrics[key]) ? "is-up" : ""}>{comparison(metrics[key], data.previousMetrics?.[key]) || ""}</small>
            </button>)}
          </div>
          <TrendChart data={data} metric={metric} />
        </section>
        <RealtimeCard data={data.realtime} />
      </div>
      {data.hourly && <HourlySessionsChart hourly={data.hourly} days={days} />}
      {data.warnings.length > 0 && <div className="web-warnings" role="status">{data.warnings.map((warning, index) => <span key={index}>{warning}</span>)}</div>}
      <h2 className="web-section-heading">おすすめ</h2>
      {cards ? <div className="web-recommendations">
        <RecommendationCard title="国別のアクティブユーザー" items={cards.countries} unit="人" kind="country" days={days} defaultView="pie" />
        <RecommendationCard title="市区町村" items={cards.cities} unit="人" kind="cities" days={days} defaultView="pie" />
        <RecommendationCard title="よく見られたページ" items={cards.pages} unit="回" kind="pages" days={days} defaultView="pie" />
        <RecommendationCard title="流入チャネル" items={cards.channels} unit="セッション" kind="channels" days={days} defaultView="pie" />
        <RecommendationCard title="初回訪問の参照元・メディア" items={cards.firstUserSources} unit="人" kind="firstUserSources" days={days} defaultView="pie" />
        <RecommendationCard title="セッションの参照元・メディア" items={cards.sessionSources} unit="セッション" kind="sessionSources" days={days} defaultView="pie" />
        <RecommendationCard title="キーイベント・プラットフォーム" items={cards.keyEventsByPlatform} unit="件" days={days} defaultView="pie" />
      </div> : <div className="web-state">内訳を取得できませんでした。</div>}
    </> : null}
  </section>;
}
