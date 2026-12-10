import type {
  WebAnalyticsOverview, WebDetailReport, WebMetric, WebPeriod, WebReportKind,
} from "./types";

const DAY = 86_400_000;
const JAPAN_OFFSET = 9 * 3_600_000;
const metricDefinitions = {
  activeUsers: { key: "activeUsers", label: "アクティブユーザー" },
  newUsers: { key: "newUsers", label: "新規ユーザー" },
  sessions: { key: "sessions", label: "セッション" },
  eventCount: { key: "eventCount", label: "イベント数" },
  keyEvents: { key: "keyEvents", label: "キーイベント" },
  screenPageViews: { key: "screenPageViews", label: "表示回数" },
} as const;

type Metric = keyof typeof metricDefinitions;
type DemoDay = { date: string; traffic: Record<Metric, number>; hourCounts: number[] };
type DimensionItem = { label: string; weight: number; path?: string };
type Dimension = {
  label: string;
  primary: Metric;
  metrics: readonly Metric[];
  items: readonly DimensionItem[];
};

const userMetrics = ["activeUsers", "newUsers", "sessions", "eventCount", "keyEvents"] as const;
const trafficMetrics = ["sessions", "activeUsers", "newUsers", "eventCount", "keyEvents"] as const;
const firstVisitMetrics = ["newUsers", "activeUsers", "sessions", "eventCount", "keyEvents"] as const;
const hourWeights = [5, 4, 2, 2, 2, 3, 5, 9, 10, 11, 14, 17, 19, 15, 13, 12, 13, 15, 17, 21, 23, 21, 15, 9];

const dimensions = {
  country: {
    label: "国", primary: "activeUsers", metrics: userMetrics,
    items: [
      { label: "日本", weight: 76 }, { label: "アメリカ合衆国", weight: 8 },
      { label: "台湾", weight: 5 }, { label: "韓国", weight: 4 },
      { label: "香港", weight: 3 }, { label: "シンガポール", weight: 2 },
      { label: "オーストラリア", weight: 2 },
    ],
  },
  cities: {
    label: "市区町村", primary: "activeUsers", metrics: userMetrics,
    items: [
      { label: "京都市", weight: 23 }, { label: "大阪市", weight: 18 }, { label: "東京都", weight: 15 },
      { label: "横浜市", weight: 8 }, { label: "名古屋市", weight: 6 }, { label: "神戸市", weight: 6 },
      { label: "台北市", weight: 5 }, { label: "ソウル", weight: 4 }, { label: "香港", weight: 3 },
      { label: "シンガポール", weight: 2 }, { label: "シドニー", weight: 2 },
      { label: "ロサンゼルス", weight: 4 }, { label: "ニューヨーク", weight: 4 },
    ],
  },
  pages: {
    label: "ページタイトル", primary: "screenPageViews",
    metrics: ["screenPageViews", "activeUsers", "sessions", "eventCount", "keyEvents"],
    items: [
      { label: "打田漬物のレシピ", path: "/", weight: 27 },
      { label: "レシピ一覧", path: "/recipes", weight: 21 },
      { label: "しば漬のタルタルソース", path: "/recipes/shibazuke-tartar", weight: 13 },
      { label: "すぐきとごまのおにぎり", path: "/recipes/suguki-rice", weight: 9 },
      { label: "千枚漬とスモークサーモンのひと口巻き", path: "/recipes/senmaizuke-roll", weight: 8 },
      { label: "おんぶ漬とツナの和えもの", path: "/recipes/onbuzuke-salad", weight: 7 },
      { label: "古壬生菜漬の混ぜごはん", path: "/recipes/mibuna-rice", weight: 6 },
      { label: "商品から探す", path: "/products", weight: 5 },
      { label: "お弁当のレシピ", path: "/recipes?occasion=bento", weight: 4 },
    ],
  },
  channels: {
    label: "デフォルト チャネル グループ", primary: "sessions", metrics: trafficMetrics,
    items: [
      { label: "Organic Search", weight: 41 }, { label: "Organic Social", weight: 27 },
      { label: "Direct", weight: 18 }, { label: "Referral", weight: 7 },
      { label: "Paid Social", weight: 4 }, { label: "Email", weight: 3 },
    ],
  },
  firstUserSources: {
    label: "ユーザーの最初の参照元 / メディア", primary: "newUsers", metrics: firstVisitMetrics,
    items: [
      { label: "google / organic", weight: 37 }, { label: "instagram / social", weight: 29 },
      { label: "(direct) / (none)", weight: 16 }, { label: "yahoo / organic", weight: 5 },
      { label: "kyoto-uchida.ne.jp / referral", weight: 5 }, { label: "instagram / paid", weight: 4 },
      { label: "bing / organic", weight: 2 }, { label: "newsletter / email", weight: 2 },
    ],
  },
  sessionSources: {
    label: "セッションの参照元 / メディア", primary: "sessions", metrics: trafficMetrics,
    items: [
      { label: "google / organic", weight: 33 }, { label: "instagram / social", weight: 27 },
      { label: "(direct) / (none)", weight: 18 }, { label: "yahoo / organic", weight: 5 },
      { label: "kyoto-uchida.ne.jp / referral", weight: 7 }, { label: "instagram / paid", weight: 4 },
      { label: "bing / organic", weight: 3 }, { label: "newsletter / email", weight: 3 },
    ],
  },
} satisfies Record<WebReportKind, Dimension>;

function allocate(total: number, weights: readonly number[]) {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const shares = weights.map((weight, index) => {
    const exact = total * weight / weightSum;
    return { index, value: Math.floor(exact), remainder: exact % 1 };
  });
  const remaining = total - shares.reduce((sum, share) => sum + share.value, 0);
  const ranked = [...shares].sort((a, b) => b.remainder - a.remainder);
  for (const share of ranked.slice(0, remaining)) share.value += 1;
  return shares.map(({ value }) => value);
}

function demoDay(dayIndex: number): DemoDay {
  const activeUsers = 185 + dayIndex % 29 + Math.round(42 * Math.sin(dayIndex * .64)) + (dayIndex % 7 < 2 ? 38 : 0);
  const sessions = Math.round(activeUsers * 1.24);
  const screenPageViews = Math.round(sessions * (2.1 + dayIndex % 5 * .09));
  return {
    date: new Date(dayIndex * DAY).toISOString().slice(0, 10),
    traffic: {
      activeUsers, sessions, screenPageViews,
      newUsers: Math.round(activeUsers * (.57 + dayIndex % 4 * .03)),
      eventCount: screenPageViews + Math.round(sessions * 2.8),
      keyEvents: Math.round(sessions * (.055 + dayIndex % 6 * .008)),
    },
    hourCounts: allocate(sessions, hourWeights.map((weight, hour) => weight * (1 + .24 * Math.sin(dayIndex + hour)))),
  };
}

function windowEndingBefore(day: number, length: WebPeriod) {
  return Array.from({ length }, (_, index) => demoDay(day - length + index));
}

const overviewMetrics: readonly WebMetric[] = ["activeUsers", "eventCount", "keyEvents", "screenPageViews"];

export function demoOverview(days: WebPeriod, now = new Date()): WebAnalyticsOverview {
  const localTime = new Date(now.getTime() + JAPAN_OFFSET);
  const dayIndex = Math.floor(localTime.getTime() / DAY);
  const currentHour = localTime.getUTCHours();
  const today = demoDay(dayIndex);
  const current = windowEndingBefore(dayIndex, days);
  const previous = windowEndingBefore(dayIndex - days, days);
  const toTotals = (window: DemoDay[]) => Object.fromEntries(
    overviewMetrics.map((metric) => [metric, window.reduce((sum, day) => sum + day.traffic[metric], 0)]),
  ) as Record<WebMetric, number>;
  const toDaily = (day: DemoDay) => ({ date: day.date, ...day.traffic });
  const breakdown = (kind: WebReportKind) => {
    const report = buildReport(kind, days, current);
    return report.rows.map((row) => ({
      label: row.label,
      path: row.path,
      value: row.values[report.primaryMetric],
    }));
  };
  const minute = Math.floor(now.getTime() / 60_000);
  const realtimeMinutes = Array.from({ length: 30 }, (_, minuteAgo) => ({
    minuteAgo, activeUsers: Math.round(Math.abs(Math.sin((minute - minuteAgo) * 1.9)) * 3),
  }));
  const activeUsers = realtimeMinutes.reduce((sum, item) => sum + item.activeUsers, 0);
  return {
    configured: true, days, fetchedAt: now.toISOString(), warnings: [],
    metrics: toTotals(current), previousMetrics: toTotals(previous),
    daily: current.map(toDaily), previousDaily: previous.map(toDaily),
    hourly: {
      average: hourWeights.map((_, hour) => current.reduce((sum, day) => sum + day.hourCounts[hour], 0) / days),
      today: today.hourCounts.map((value, hour) => hour < currentHour ? value : hour === currentHour ? Math.round(value * localTime.getUTCMinutes() / 60) : null),
      currentHour, baselineDays: days, baselineStartDate: current[0].date,
      baselineEndDate: current[current.length - 1].date,
    },
    realtime: {
      activeUsers, minutes: realtimeMinutes,
      countries: allocate(activeUsers, [88, 8, 4]).map((value, index) => ({ label: ["日本", "台湾", "アメリカ合衆国"][index], value })),
    },
    cards: {
      countries: breakdown("country"), cities: breakdown("cities"), pages: breakdown("pages"),
      channels: breakdown("channels"), firstUserSources: breakdown("firstUserSources"), sessionSources: breakdown("sessionSources"),
      keyEventsByPlatform: [{ label: "Web", value: toTotals(current).keyEvents }],
    },
  };
}

function buildReport(kind: WebReportKind, days: WebPeriod, window: DemoDay[]): WebDetailReport {
  const dimension: Dimension = dimensions[kind];
  const totals = Object.fromEntries(dimension.metrics.map((metric) => [metric, 0]));
  const rows = dimension.items.map(({ label, path }, index) => ({
    key: String(index), label, path,
    values: Object.fromEntries(dimension.metrics.map((metric) => [metric, 0])),
  }));
  const dailyByKey: WebDetailReport["dailyByKey"] = Object.fromEntries(rows.map(({ key }) => [key, []]));
  for (const { date, traffic } of window) {
    const weights = dimension.items.map((item, index) => item.weight * (1 + .12 * Math.sin(index + Number(date.slice(-2)))));
    for (const metric of dimension.metrics) {
      totals[metric] += traffic[metric];
      allocate(traffic[metric], weights).forEach((value, index) => {
        const row = rows[index];
        row.values[metric] += value;
        if (metric === dimension.primary) dailyByKey[row.key].push({ date, value });
      });
    }
  }
  return {
    configured: true, kind, days, dimensionLabel: dimension.label, primaryMetric: dimension.primary,
    metrics: dimension.metrics.map((metric) => metricDefinitions[metric]),
    rows: rows.sort((a, b) => b.values[dimension.primary] - a.values[dimension.primary]),
    daily: window.map(({ date, traffic }) => ({ date, value: traffic[dimension.primary] })),
    dailyByKey, totals, warnings: [],
  };
}

export function demoReport(kind: WebReportKind, days: WebPeriod, now = new Date()) {
  return buildReport(kind, days, windowEndingBefore(Math.floor((now.getTime() + JAPAN_OFFSET) / DAY), days));
}
