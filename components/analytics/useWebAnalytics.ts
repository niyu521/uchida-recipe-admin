"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./fetchAnalytics";
import type { WebAnalyticsOverview, WebPeriod } from "@/lib/analytics/types";

export function useWebAnalytics(days: WebPeriod) {
  const [data, setData] = useState<WebAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) { setLoading(true); setError(""); } });
    api<WebAnalyticsOverview>(`/api/demo-analytics?days=${days}`)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setData(null);
          setError(reason instanceof Error ? reason.message : "アナリティクスを読み込めませんでした。");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [days, revision]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  return { data, loading, error, refresh };
}
