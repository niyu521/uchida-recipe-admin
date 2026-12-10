export type WebMetric = "activeUsers" | "eventCount" | "keyEvents" | "screenPageViews";

export type WebMetrics = Record<WebMetric, number>;

export interface WebAnalyticsRow extends WebMetrics {
  date: string;
}

export interface WebAnalyticsItem {
  label: string;
  value: number;
  path?: string;
}

export type WebReportKind = "country" | "pages" | "channels" | "firstUserSources" | "sessionSources" | "cities";

export interface WebDetailReport {
  configured: boolean;
  kind: WebReportKind;
  days: number;
  fetchedAt?: string;
  dimensionLabel: string;
  primaryMetric: string;
  metrics: { key: string; label: string; unit?: string; format?: "number" | "percent" | "seconds" }[];
  rows: { key: string; label: string; path?: string; values: Record<string, number> }[];
  daily: { date: string; value: number }[];
  dailyByKey: Record<string, { date: string; value: number }[]>;
  totals: Record<string, number>;
  warnings: string[];
}

export interface WebAnalyticsOverview {
  configured: boolean;
  propertyId?: string;
  days: number;
  fetchedAt?: string;
  metrics: WebMetrics | null;
  previousMetrics: WebMetrics | null;
  daily: WebAnalyticsRow[];
  previousDaily: WebAnalyticsRow[];
  hourly: {
    average: number[];
    today: Array<number | null>;
    currentHour: number;
    baselineDays: number;
    baselineStartDate: string | null;
    baselineEndDate: string;
  } | null;
  realtime: {
    activeUsers: number | null;
    minutes: { minuteAgo: number; activeUsers: number }[];
    countries: WebAnalyticsItem[];
  } | null;
  cards: {
    countries: WebAnalyticsItem[];
    pages: WebAnalyticsItem[];
    channels: WebAnalyticsItem[];
    firstUserSources: WebAnalyticsItem[];
    sessionSources: WebAnalyticsItem[];
    cities: WebAnalyticsItem[];
    keyEventsByPlatform: WebAnalyticsItem[];
  } | null;
  warnings: string[];
}

export const webMetricLabels: Record<WebMetric, string> = {
  activeUsers: "アクティブユーザー",
  eventCount: "イベント数",
  keyEvents: "キーイベント",
  screenPageViews: "表示回数",
};

export const webPeriods = [7, 30, 90] as const;
export type WebPeriod = (typeof webPeriods)[number];

export function parsePeriod(input: string | null): WebPeriod {
  return webPeriods.find((days) => String(days) === input) ?? 7;
}

export const webReportKinds = ["country", "pages", "channels", "firstUserSources", "sessionSources", "cities"] as const satisfies readonly WebReportKind[];

export function isReportKind(input: string): input is WebReportKind {
  return webReportKinds.some((kind) => kind === input);
}

export const webReportTitles: Record<WebReportKind, string> = {
  country: "国別のアクティブユーザー",
  pages: "ページとスクリーン",
  channels: "流入チャネル",
  firstUserSources: "初回訪問の参照元・メディア",
  sessionSources: "セッションの参照元・メディア",
  cities: "市区町村",
};
