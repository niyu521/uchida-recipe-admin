import { demoOverview, demoReport } from "@/lib/analytics/demo";
import { isReportKind, parsePeriod } from "@/lib/analytics/types";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const days = parsePeriod(params.get("days"));
  const kind = params.get("kind");

  if (kind !== null && !isReportKind(kind)) {
    return Response.json({ error: "指定したレポートが見つかりません。" }, { status: 404 });
  }

  return Response.json(kind ? demoReport(kind, days) : demoOverview(days), {
    headers: { "Cache-Control": "no-store" },
  });
}
