import { webReportTitles, type WebReportKind } from "@/lib/analytics/types";

const cards = [
  ["国別のアクティブユーザー", "pie"],
  ["市区町村", "pie"],
  ["よく見られたページ", "pie"],
  ["流入チャネル", "pie"],
  ["初回訪問の参照元・メディア", "pie"],
  ["セッションの参照元・メディア", "pie"],
  ["キーイベント・プラットフォーム", "pie"],
] as const;

function Line({ width = "100%", className = "" }: { width?: string; className?: string }) {
  return <span className={`web-skeleton-line ${className}`} style={{ width }} />;
}

export function WebOverviewSkeleton() {
  return <div className="web-skeleton" aria-busy="true" role="status" aria-label="アナリティクスを読み込み中">
    <span className="sr-only">アナリティクスを読み込み中</span>
    <div className="web-overview-grid" aria-hidden="true">
      <section className="web-card web-trend">
        <div className="web-kpi-grid">{Array.from({ length: 4 }, (_, index) => <div className="web-kpi web-skeleton-kpi" key={index}><Line width="74%" /><Line width="45%" className="is-number" /><Line width="57%" /></div>)}</div>
        <div className="web-skeleton-trend"><Line width="100%" className="is-chart" /><div className="web-skeleton-axis"><Line width="35px" /><Line width="35px" /><Line width="35px" /><Line width="35px" /></div></div>
      </section>
      <section className="web-card web-realtime web-skeleton-realtime"><Line width="70%" /><Line width="72px" className="is-number" /><Line width="48%" /><div className="web-skeleton-bars">{Array.from({ length: 20 }, (_, index) => <Line key={index} className="is-bar" />)}</div><Line width="100%" /></section>
    </div>
    <section className="web-card web-hourly web-skeleton-hourly" aria-hidden="true">
      <div className="web-hourly-head"><div><h2>時間帯別の訪問</h2><Line width="220px" /></div></div>
      <div className="web-skeleton-bars">{Array.from({ length: 24 }, (_, index) => <Line key={index} className="is-bar" />)}</div>
    </section>
    <h2 className="web-section-heading">おすすめ</h2>
    <div className="web-recommendations" aria-hidden="true">{cards.map(([title, type]) => <section className="web-card web-recommendation web-skeleton-recommendation" key={title}><header><h3>{title}</h3></header>{type === "pie" ? <div className="web-pie-layout web-skeleton-pie-layout"><span className="web-skeleton-pie" /><div>{Array.from({ length: 5 }, (_, index) => <Line key={index} width={`${88 - index * 8}%`} />)}</div></div> : <div className="web-skeleton-list">{Array.from({ length: 5 }, (_, index) => <Line key={index} width={`${92 - index * 9}%`} />)}</div>}<Line width="64px" /></section>)}</div>
  </div>;
}

export function WebDetailSkeleton({ kind }: { kind: WebReportKind }) {
  return <div className="web-skeleton web-detail-skeleton" aria-busy="true" role="status" aria-label={`${webReportTitles[kind]}を読み込み中`}>
    <span className="sr-only">{webReportTitles[kind]}を読み込み中</span>
    <section className="web-card web-detail-chart-card" aria-hidden="true"><div className="web-detail-trend-head"><h2>{kind === "pages" ? "表示回数" : kind === "channels" || kind === "sessionSources" ? "セッション" : "アクティブユーザー"}の推移</h2><Line width="72px" /></div><div className="web-skeleton-detail-chart"><Line width="100%" className="is-chart" /><div className="web-skeleton-axis"><Line width="36px" /><Line width="36px" /><Line width="36px" /><Line width="36px" /></div></div><div className="web-detail-legend"><Line width="110px" /><Line width="92px" /><Line width="76px" /></div></section>
    <section className="web-card web-detail-table-card" aria-hidden="true"><div className="web-detail-table-toolbar"><div><h2>{webReportTitles[kind]}</h2><Line width="34px" /></div><div className="web-skeleton-search"><Line width="95px" /></div></div>{kind === "pages" && <div className="web-detail-dimensions"><Line width="150px" /></div>}<div className="web-detail-table-scroll"><table className="web-detail-table"><thead><tr><th className="web-detail-check" /><th className="web-detail-rank">#</th><th className="web-detail-label">{kind === "pages" ? "ページタイトル" : webReportTitles[kind]}</th>{Array.from({ length: 5 }, (_, index) => <th key={index}><Line width="68px" /></th>)}</tr></thead><tbody>{Array.from({ length: 7 }, (_, index) => <tr key={index}><td className="web-detail-check"><Line width="16px" /></td><td className="web-detail-rank"><Line width="16px" /></td><td className="web-detail-label"><Line width={`${83 - index * 5}%`} />{kind === "pages" && <Line width="42%" />}</td>{Array.from({ length: 5 }, (_, cell) => <td key={cell}><Line width="44px" /></td>)}</tr>)}</tbody></table></div></section>
  </div>;
}
