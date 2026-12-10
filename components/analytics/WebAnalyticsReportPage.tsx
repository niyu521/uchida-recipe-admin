"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { PageHeading, AnalyticsToolbar } from "./AnalyticsControls";
import { api } from "./fetchAnalytics";
import type { WebDetailReport, WebReportKind } from "@/lib/analytics/types";
import { parsePeriod, webReportTitles, type WebPeriod } from "@/lib/analytics/types";
import { WebDetailSkeleton } from "./WebAnalyticsSkeleton";

const lineColors = ["var(--web-chart-1)", "var(--web-chart-2)", "var(--web-chart-3)", "var(--web-chart-4)", "var(--web-chart-5)"];
const PAGE_SIZE = 20;

function valueText(value: number | undefined, format?: string) {
  if (value === undefined || !Number.isFinite(value)) return "—";
  if (format === "percent") return `${(value * 100).toFixed(1)}%`;
  if (format === "seconds") {
    const seconds = Math.round(value);
    return seconds >= 60 ? `${Math.floor(seconds / 60)}分${String(seconds % 60).padStart(2, "0")}秒` : `${seconds}秒`;
  }
  return value.toLocaleString("ja-JP", { maximumFractionDigits: Number.isInteger(value) ? 0 : 2 });
}

function Trend({ report, selected }: { report: WebDetailReport; selected: string[] }) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(700);
  useEffect(() => {
    const element = chartRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setChartWidth(Math.max(280, Math.round(element.clientWidth))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const series = selected.length ? selected.map((key, index) => ({
    key,
    label: report.rows.find((row) => row.key === key)?.label || key,
    data: report.dailyByKey[key] || [],
    color: lineColors[index % lineColors.length],
  })) : [{ key: "total", label: "全体", data: report.daily, color: lineColors[0] }];
  const days = report.daily.map((row) => row.date);
  const max = Math.max(1, ...series.flatMap((item) => item.data.map((row) => row.value)));
  const width = chartWidth, height = 230, left = 40, right = width - 12, top = 17, bottom = 198;
  const short = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;
  const point = (date: string, value: number) => ({
    x: left + (days.length < 2 ? 0 : Math.max(0, days.indexOf(date)) / (days.length - 1)) * (right - left),
    y: bottom - (value / max) * (bottom - top),
  });
  return <div className="web-detail-trend" ref={chartRef}>
    <div className="web-detail-trend-head"><h2>{report.metrics.find((item) => item.key === report.primaryMetric)?.label || report.dimensionLabel}の推移</h2><span>過去{report.days}日間</span></div>
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`${series.map((item) => item.label).join("、")}の日別推移`}>
      {[0, .25, .5, .75, 1].map((step) => <g key={step}><line x1={left} x2={right} y1={bottom - step * (bottom - top)} y2={bottom - step * (bottom - top)} className="web-trend-grid" /><text x={left - 10} y={bottom - step * (bottom - top) + 4} textAnchor="end" className="web-trend-axis">{valueText(Math.round(max * step))}</text></g>)}
      {series.map((item) => {
        const ordered = days.map((date) => ({ date, value: item.data.find((row) => row.date === date)?.value || 0 }));
        const d = ordered.map((row, index) => { const p = point(row.date, row.value); return `${index ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join(" ");
        return <g key={item.key}><path d={d} fill="none" stroke={item.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />{ordered.map((row) => { const p = point(row.date, row.value); return <circle key={row.date} cx={p.x} cy={p.y} r="7" fill="transparent"><title>{`${item.label} ${short(row.date)}: ${valueText(row.value)}`}</title></circle>; })}</g>;
      })}
      {days.map((date, index) => (index === 0 || index === days.length - 1 || index % Math.max(1, Math.ceil(days.length / (width < 500 ? 3 : 7))) === 0) && <text key={date} x={point(date, 0).x} y={height - 7} textAnchor={index === 0 ? "start" : index === days.length - 1 ? "end" : "middle"} className="web-trend-axis">{short(date)}</text>)}
    </svg>
    <div className="web-detail-legend">{series.map((item) => <span key={item.key}><i style={{ background: item.color }} />{item.label}</span>)}</div>
  </div>;
}

export function WebAnalyticsReportPage({ kind }: { kind: WebReportKind }) {
  const params = useSearchParams(), router = useRouter(), pathname = usePathname();
  const days = parsePeriod(params.get("days"));
  const [report, setReport] = useState<WebDetailReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [pageDimension, setPageDimension] = useState<"title" | "path">("title");
  const [sort, setSort] = useState<{ key: string; desc: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) { setLoading(true); setError(""); } });
    api<WebDetailReport>(`/api/demo-analytics?kind=${kind}&days=${days}`)
      .then((value) => { if (!cancelled) { setReport(value); setSelected(value.rows.slice(0, 4).map((row) => row.key)); setPage(0); } })
      .catch((reason: unknown) => { if (!cancelled) { setReport(null); setError(reason instanceof Error ? reason.message : "レポートを読み込めませんでした。"); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [kind, days, revision]);

  const rows = useMemo(() => {
    const matched = (report?.rows || []).filter((row) => `${row.label} ${row.path || ""}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
    if (sort) matched.sort((a, b) => sort.key === "label" ? (sort.desc ? -1 : 1) * a.label.localeCompare(b.label, "ja") : (sort.desc ? -1 : 1) * ((a.values[sort.key] || 0) - (b.values[sort.key] || 0)));
    return matched;
  }, [report, query, sort]);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const changeSort = (key: string) => setSort((current) => current?.key === key ? { key, desc: !current.desc } : { key, desc: key !== "label" });
  const toggleRow = (key: string) => setSelected((current) => current.includes(key) ? current.filter((item) => item !== key) : current.length < 5 ? [...current, key] : [...current.slice(1), key]);
  const choosePeriod = (value: WebPeriod) => router.push(`${pathname}?days=${value}`, { scroll: false });
  return <section className="web-analytics-page web-detail-page">
    <PageHeading title={webReportTitles[kind]} actions={<Link href={`/analytics?days=${days}`} className="button secondary web-detail-back" aria-label="アナリティクスの概要に戻る"><ArrowLeft size={16} /><span>概要に戻る</span></Link>} />
    <AnalyticsToolbar days={days} onPeriodChange={choosePeriod}>
      <button type="button" className="web-detail-refresh" onClick={() => setRevision((value) => value + 1)} disabled={loading}>更新</button>
    </AnalyticsToolbar>
    {loading && <WebDetailSkeleton kind={kind} />}
    {error && <div className="web-state" role="alert"><strong>読み込みに失敗しました</strong><p>{error}</p><button type="button" className="button secondary" onClick={() => setRevision((value) => value + 1)}>再読み込み</button></div>}
    {!loading && !error && report?.configured && <>
      <section className="web-card web-detail-chart-card"><Trend report={report} selected={selected} /></section>
      {report.warnings.length > 0 && <div className="web-warnings" role="status">{report.warnings.map((warning) => <span key={warning}>{warning}</span>)}</div>}
      <section className="web-card web-detail-table-card" aria-label={`${webReportTitles[kind]}の一覧`}>
        <div className="web-detail-table-toolbar"><div><h2>{webReportTitles[kind]}</h2><span>{rows.length.toLocaleString("ja-JP")}件</span></div><label className="web-detail-search"><Search size={16} aria-hidden="true" /><input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="検索" aria-label="レポート内を検索" /></label></div>
        {kind === "pages" && <div className="web-detail-dimensions" role="group" aria-label="ページの表示項目"><button type="button" aria-pressed={pageDimension === "title"} onClick={() => setPageDimension("title")}>ページタイトル</button><button type="button" aria-pressed={pageDimension === "path"} onClick={() => setPageDimension("path")}>URL</button></div>}
        <div className="web-detail-table-scroll" tabIndex={0} role="region" aria-label="内訳の表。横にスクロールできます"><table className="web-detail-table"><thead><tr><th scope="col" className="web-detail-check"><span className="sr-only">グラフに表示</span></th><th scope="col" className="web-detail-rank">#</th><th scope="col" className="web-detail-label"><button type="button" onClick={() => changeSort("label")}>{kind === "pages" ? pageDimension === "title" ? "ページタイトル" : "URL" : report.dimensionLabel}{sort?.key === "label" ? sort.desc ? " ↓" : " ↑" : ""}</button></th>{report.metrics.map((metric) => <th scope="col" key={metric.key}><button type="button" onClick={() => changeSort(metric.key)}>{metric.label}{sort?.key === metric.key ? sort.desc ? " ↓" : " ↑" : ""}</button></th>)}</tr></thead><tbody><tr className="web-detail-total"><td colSpan={2} /><th scope="row" className="web-detail-label">合計</th>{report.metrics.map((metric) => <td key={metric.key}>{valueText(report.totals[metric.key], metric.format)}</td>)}</tr>{pageRows.map((row, index) => <tr key={row.key}><td className="web-detail-check"><input type="checkbox" checked={selected.includes(row.key)} onChange={() => toggleRow(row.key)} aria-label={`${row.label}をグラフに表示`} /></td><td className="web-detail-rank">{page * PAGE_SIZE + index + 1}</td><td className="web-detail-label"><span>{kind === "pages" && pageDimension === "path" ? row.path || "—" : row.label}</span>{kind === "pages" && pageDimension === "title" && row.path && <small className="web-detail-url">{row.path}</small>}</td>{report.metrics.map((metric) => <td key={metric.key}>{valueText(row.values[metric.key], metric.format)}</td>)}</tr>)}</tbody></table>{!pageRows.length && <p className="web-detail-empty">該当するデータはありません。</p>}</div>
        {rows.length > PAGE_SIZE && <div className="web-detail-pagination"><span>{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, rows.length)} / {rows.length}</span><button type="button" aria-label="前のページ" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={18} /></button><button type="button" aria-label="次のページ" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}><ChevronRight size={18} /></button></div>}
      </section>
    </>}
  </section>;
}
