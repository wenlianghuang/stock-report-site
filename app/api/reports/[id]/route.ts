import { NextResponse } from "next/server";
import { deleteReport, findReportById, updateReport } from "@/lib/db";
import { isValidReportStatus } from "@/lib/validate";
import { requireUser } from "@/lib/auth";
import { getAgentJob, getHoldingsBriefingJob } from "@/lib/agent-client";
import {
  HOLDINGS_BRIEFING_STOCK_NAME,
  isHoldingsBriefingReport,
} from "@/lib/holdings-briefing";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }

  const { id } = await context.params;
  const report = await findReportById(id);
  if (!report || report.userId !== user.id) {
    return NextResponse.json({ error: "找不到報告" }, { status: 404 });
  }

  if (isHoldingsBriefingReport(report)) {
    const canReturnCached =
      report.status === "done" && Boolean(report.markdown);
    if (canReturnCached) {
      return NextResponse.json({
        report,
        markdown: report.markdown,
        positionMarkdown: null,
        agentJob: null,
      });
    }

    try {
      const job = await getHoldingsBriefingJob(report.agentJobId);
      const patch: Parameters<typeof updateReport>[1] = {
        stockName: HOLDINGS_BRIEFING_STOCK_NAME,
      };
      if (isValidReportStatus(job.status)) {
        patch.status = job.status;
      }
      if (job.trade_date) {
        patch.tradeDate = job.trade_date;
      }
      if (job.error) {
        patch.error = job.error;
      }
      if (job.markdown) {
        patch.markdown = job.markdown;
      }

      await updateReport(report.id, patch);
      const refreshed = await findReportById(id);
      return NextResponse.json({
        report: refreshed,
        markdown: job.markdown ?? refreshed?.markdown ?? null,
        positionMarkdown: null,
        agentJob: null,
        holdingsBriefingJob: job,
      });
    } catch (error) {
      if (report.status === "done" && report.markdown) {
        return NextResponse.json({
          report,
          markdown: report.markdown,
          positionMarkdown: null,
          agentJob: null,
        });
      }
      const message =
        error instanceof Error ? error.message : "無法取得持股盤點狀態";
      return NextResponse.json({ error: message }, { status: 502 });
    }
  }

  const canReturnCached =
    report.status === "done" &&
    report.markdown &&
    report.stockName &&
    report.factsJson &&
    report.historyJson &&
    (!report.isHolding || report.positionMarkdown);

  if (canReturnCached) {
    return NextResponse.json({
      report,
      markdown: report.markdown,
      positionMarkdown: report.positionMarkdown ?? null,
      agentJob: null,
    });
  }

  try {
    const agentJob = await getAgentJob(report.agentJobId);
    const patch: Parameters<typeof updateReport>[1] = {};

    if (isValidReportStatus(agentJob.status)) {
      patch.status = agentJob.status;
    }
    if (agentJob.trade_date) {
      patch.tradeDate = agentJob.trade_date;
    }
    if (agentJob.error) {
      patch.error = agentJob.error;
    }
    if (agentJob.markdown) {
      patch.markdown = agentJob.markdown;
    }
    if (agentJob.position_markdown) {
      patch.positionMarkdown = agentJob.position_markdown;
    }
    if (agentJob.stock_name) {
      patch.stockName = agentJob.stock_name;
    }
    if (agentJob.facts_json) {
      patch.factsJson = agentJob.facts_json;
    }
    if (agentJob.history_json) {
      patch.historyJson = agentJob.history_json;
    }
    if (agentJob.summary_json) {
      patch.summaryJson = agentJob.summary_json;
    }

    if (Object.keys(patch).length > 0) {
      await updateReport(report.id, patch);
    }

    const refreshed = await findReportById(id);
    return NextResponse.json({
      report: refreshed,
      markdown: agentJob.markdown ?? refreshed?.markdown ?? null,
      positionMarkdown:
        agentJob.position_markdown ?? refreshed?.positionMarkdown ?? null,
      agentJob,
    });
  } catch (error) {
    if (report.status === "done" && report.markdown) {
      return NextResponse.json({
        report,
        markdown: report.markdown,
        positionMarkdown: report.positionMarkdown ?? null,
        agentJob: null,
      });
    }

    const message =
      error instanceof Error ? error.message : "無法取得任務狀態";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }

  const { id } = await context.params;
  const report = await findReportById(id);
  if (!report || report.userId !== user.id) {
    return NextResponse.json({ error: "找不到報告" }, { status: 404 });
  }

  const deleted = await deleteReport(id, user.id);
  if (!deleted) {
    return NextResponse.json({ error: "無法刪除報告" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
