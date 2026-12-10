import type { WebAnalyticsOverview } from "@/lib/analytics/types";

type Hourly = NonNullable<WebAnalyticsOverview["hourly"]>;

const WIDTH = 900;
const HEIGHT = 255;
const LEFT = 48;
const RIGHT = 870;
const TOP = 16;
const BOTTOM = 214;
const center = (hour: number) => LEFT + (hour + .5) * (RIGHT - LEFT) / 24;
const display = (value: number) => value.toLocaleString("ja-JP", { maximumFractionDigits: 1 });

export function HourlySessionsChart({ hourly, days }: { hourly: Hourly; days: number }) {
  const max = Math.max(1, ...hourly.average, ...hourly.today.filter((value): value is number => value !== null));
  const y = (value: number) => BOTTOM - value / max * (BOTTOM - TOP);
  const points = hourly.today.flatMap((value, hour) => value === null ? [] : [{ x: center(hour), y: y(value) }]);
  const line = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const detail = hourly.average.map((average, hour) => `${hour}時台 平均${display(average)}件、今日${hourly.today[hour] === null ? "未到来" : `${hourly.today[hour]}件`}`).join("。 ");

  return <section className="web-card web-hourly" aria-labelledby="web-hourly-heading">
    <div className="web-hourly-head">
      <div><h2 id="web-hourly-heading">時間帯別の訪問</h2><p>過去{days}日間と今日のセッション開始数</p></div>
      <div className="web-hourly-legend" aria-hidden="true"><span><i className="is-average" />1日平均{hourly.baselineDays < days ? `（対象${hourly.baselineDays}日）` : ""}</span><span><i className="is-today" />今日</span></div>
    </div>
    <div className="web-hourly-scroll" role="region" aria-label="時間帯別の訪問グラフ。横にスクロールできます" tabIndex={0}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`0時から24時までの時間帯別セッション数。${detail}`}>
        {[0, .25, .5, .75, 1].map(step => <g key={step}>
          <line x1={LEFT} x2={RIGHT} y1={y(max * step)} y2={y(max * step)} className="web-trend-grid" />
          <text x={LEFT - 9} y={y(max * step) + 4} textAnchor="end" className="web-trend-axis">{display(max * step)}</text>
        </g>)}
        {hourly.average.map((average, hour) => <rect key={hour} x={center(hour) - 10} y={y(average)} width="20" height={Math.max(0, BOTTOM - y(average))} rx="3" className="web-hourly-bar"><title>{hour}時台の1日平均：{display(average)}セッション</title></rect>)}
        {points.length > 1 && <path d={line} className="web-hourly-line" />}
        {hourly.today.map((value, hour) => value === null ? null : <circle key={hour} cx={center(hour)} cy={y(value)} r="3.5" className="web-hourly-point"><title>今日{hour}時台：{value}セッション</title></circle>)}
        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map(hour => <text key={hour} x={LEFT + hour * (RIGHT - LEFT) / 24} y={HEIGHT - 8} textAnchor={hour === 0 ? "start" : hour === 24 ? "end" : "middle"} className="web-trend-axis">{hour}時</text>)}
      </svg>
    </div>
    <p className="web-hourly-note">{hourly.baselineDays < days && hourly.baselineStartDate ? `平均は${hourly.baselineStartDate}以降の${hourly.baselineDays}日で算出。` : ""}時刻は日本時間です。今日の線はサンプルの集計時刻まで表示しています。</p>
  </section>;
}
