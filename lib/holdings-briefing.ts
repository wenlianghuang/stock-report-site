import type { ReportRecord } from "@/lib/types";

/** Reserved stock id for the cross-holding daily briefing entry in the reports folder. */
export const HOLDINGS_BRIEFING_STOCK_ID = "0000";

export const HOLDINGS_BRIEFING_STOCK_NAME = "持股盤點";

export function isHoldingsBriefingStockId(stockId: string | null | undefined): boolean {
  return String(stockId || "").trim() === HOLDINGS_BRIEFING_STOCK_ID;
}

export function isHoldingsBriefingReport(
  report: Pick<ReportRecord, "stockId"> | null | undefined,
): boolean {
  return Boolean(report && isHoldingsBriefingStockId(report.stockId));
}
