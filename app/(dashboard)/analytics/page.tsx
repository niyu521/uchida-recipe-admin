import { Suspense } from "react";
import { WebAnalyticsPage } from "@/components/analytics/WebAnalyticsPage";
import { WebOverviewSkeleton } from "@/components/analytics/WebAnalyticsSkeleton";

export const metadata = { title: "アナリティクス | 打田漬物" };

export default function Page() {
  return <Suspense fallback={<WebOverviewSkeleton />}><WebAnalyticsPage /></Suspense>;
}
