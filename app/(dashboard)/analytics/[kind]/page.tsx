import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WebAnalyticsReportPage } from "@/components/analytics/WebAnalyticsReportPage";
import { WebDetailSkeleton } from "@/components/analytics/WebAnalyticsSkeleton";
import { isReportKind } from "@/lib/analytics/types";

export const metadata = { title: "アナリティクス詳細 | 打田漬物" };

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isReportKind(kind)) notFound();
  return <Suspense fallback={<WebDetailSkeleton kind={kind} />}><WebAnalyticsReportPage kind={kind} /></Suspense>;
}
