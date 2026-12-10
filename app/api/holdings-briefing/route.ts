import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import {
  checkAgentHealth,
  createHoldingsBriefingJob,
} from "@/lib/agent-client";
import { createReport, listHoldingsForUser, updateReport } from "@/lib/db";
import {
  HOLDINGS_BRIEFING_STOCK_ID,
  HOLDINGS_BRIEFING_STOCK_NAME,
} from "@/lib/holdings-briefing";
import { selectHoldingsForAnalysis } from "@/lib/holding-report";
import { isValidTradeDate } from "@/lib/validate";

export const maxDuration = 30;

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }

  const healthy = await checkAgentHealth();
  if (!healthy) {
    return NextResponse.json(
      {
        error:
          "Stock API 未啟動。請先啟動 stock-winning-rate API（:8765）。",
      },
      { status: 503 },
    );
  }

  let body: { tradeDate?: string; force?: boolean } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const tradeDate = body.tradeDate?.trim() ?? "";
  if (tradeDate && !isValidTradeDate(tradeDate)) {
    return NextResponse.json(
      { error: "交易日期格式須為 YYYY-MM-DD" },
      { status: 400 },
    );
  }

  const holdings = await listHoldingsForUser(user.id, { limit: 100 });
  const { selected, truncated } = selectHoldingsForAnalysis(holdings);
  if (selected.length === 0) {
    return NextResponse.json(
      { error: "尚無可用持股。請先在持股頁儲存股數與均價。" },
      { status: 404 },
    );
  }

  try {
    const job = await createHoldingsBriefingJob({
      tradeDate: tradeDate || undefined,
      force: Boolean(body.force),
      holdings: selected.map((item) => ({
        stockId: item.stockId,
        shareCount: item.shareCount,
        avgCost: item.avgCost,
        usesMargin: item.usesMargin,
        cashShareCount: item.cashShareCount,
        cashAvgCost: item.cashAvgCost,
        marginShareCount: item.marginShareCount,
        marginAvgCost: item.marginAvgCost,
      })),
    });

    const report = await createReport({
      userId: user.id,
      stockId: HOLDINGS_BRIEFING_STOCK_ID,
      agentJobId: job.id,
      tradeDate: job.trade_date || tradeDate || undefined,
    });
    const labeled =
      (await updateReport(report.id, {
        stockName: HOLDINGS_BRIEFING_STOCK_NAME,
        status: isValidQueuedStatus(job.status) ? job.status : "queued",
        tradeDate: job.trade_date || report.tradeDate,
      })) ?? { ...report, stockName: HOLDINGS_BRIEFING_STOCK_NAME };

    return NextResponse.json({ job, report: labeled, truncated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "無法啟動持股盤點";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

function isValidQueuedStatus(
  status: string,
): status is "queued" | "fetching" | "gating" | "positioning" | "done" | "failed" {
  return ["queued", "fetching", "gating", "positioning", "done", "failed"].includes(
    status,
  );
}
