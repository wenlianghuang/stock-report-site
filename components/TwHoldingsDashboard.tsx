"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  SHARES_PER_LOT,
  formatMarginQuantity,
  sharesToLots,
} from "@/lib/holding-legs";

type HoldingDraft = {
  key: string;
  stockId: string;
  cashShareCount: string;
  cashAvgCost: string;
  marginLotCount: string;
  marginAvgCost: string;
  shareCount?: number;
  avgCost?: number;
  usesMargin?: boolean;
  updatedAt?: string;
  dirty: boolean;
  saving: boolean;
  removing: boolean;
  error: string;
  notice: string;
};

type ListedHolding = {
  stockId: string;
  shareCount: number;
  avgCost: number;
  usesMargin?: boolean;
  cashShareCount?: number;
  cashAvgCost?: number;
  marginShareCount?: number;
  marginAvgCost?: number;
  updatedAt?: string;
};

function newDraftKey(): string {
  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function emptyDraft(): HoldingDraft {
  return {
    key: newDraftKey(),
    stockId: "",
    cashShareCount: "",
    cashAvgCost: "",
    marginLotCount: "",
    marginAvgCost: "",
    dirty: true,
    saving: false,
    removing: false,
    error: "",
    notice: "",
  };
}

function holdingToDraft(holding: ListedHolding): HoldingDraft {
  const draft = emptyDraft();
  draft.key = holding.stockId;
  draft.stockId = holding.stockId;
  draft.shareCount = holding.shareCount;
  draft.avgCost = holding.avgCost;
  draft.usesMargin = holding.usesMargin;
  draft.updatedAt = holding.updatedAt;
  draft.dirty = false;

  if (holding.cashShareCount || holding.marginShareCount) {
    if (holding.cashShareCount) {
      draft.cashShareCount = String(holding.cashShareCount);
      draft.cashAvgCost = String(holding.cashAvgCost ?? "");
    }
    if (holding.marginShareCount) {
      const lots = sharesToLots(holding.marginShareCount);
      draft.marginLotCount =
        lots != null
          ? String(lots)
          : String(Math.round(holding.marginShareCount / 1000));
      draft.marginAvgCost = String(holding.marginAvgCost ?? "");
    }
    return draft;
  }

  if (holding.shareCount && holding.avgCost) {
    if (holding.usesMargin) {
      const lots = sharesToLots(holding.shareCount);
      draft.marginLotCount =
        lots != null
          ? String(lots)
          : String(Math.round(holding.shareCount / 1000));
      draft.marginAvgCost = String(holding.avgCost);
    } else {
      draft.cashShareCount = String(holding.shareCount);
      draft.cashAvgCost = String(holding.avgCost);
    }
  }
  return draft;
}

function parseDraft(draft: HoldingDraft) {
  const cashShares = draft.cashShareCount ? Number(draft.cashShareCount) : 0;
  const cashCost = draft.cashAvgCost ? Number(draft.cashAvgCost) : undefined;
  const marginLots = draft.marginLotCount ? Number(draft.marginLotCount) : 0;
  const marginCost = draft.marginAvgCost ? Number(draft.marginAvgCost) : undefined;
  const cashOk =
    cashShares > 0 &&
    cashCost !== undefined &&
    Number.isFinite(cashCost) &&
    cashCost > 0;
  const marginOk =
    marginLots > 0 &&
    Number.isInteger(marginLots) &&
    marginCost !== undefined &&
    Number.isFinite(marginCost) &&
    marginCost > 0;
  const emptied =
    !draft.cashShareCount &&
    !draft.cashAvgCost &&
    !draft.marginLotCount &&
    !draft.marginAvgCost;
  return { cashOk, marginOk, cashShares, cashCost, marginLots, marginCost, emptied };
}

function formatUpdatedAt(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("zh-TW", { hour12: false });
}

export function TwHoldingsDashboard() {
  const [rows, setRows] = useState<HoldingDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  async function reload() {
    setLoadError("");
    try {
      const response = await fetch("/api/holdings/list", { cache: "no-store" });
      const payload = (await response.json()) as {
        holdings?: ListedHolding[];
        error?: string;
      };
      if (!response.ok) {
        setLoadError(payload.error ?? "無法讀取持股");
        return;
      }
      setRows((payload.holdings ?? []).map(holdingToDraft));
    } catch {
      setLoadError("無法讀取持股");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  function patchRow(key: string, patch: Partial<HoldingDraft>) {
    setRows((prev) =>
      prev.map((row) =>
        row.key === key
          ? {
              ...row,
              ...patch,
              dirty: patch.dirty ?? true,
              notice: patch.notice ?? "",
              error: patch.error ?? "",
            }
          : row,
      ),
    );
  }

  function addRow() {
    setRows((prev) => [...prev, emptyDraft()]);
  }

  async function saveRow(row: HoldingDraft) {
    const stockId = row.stockId.trim();
    if (!/^\d{4,6}$/.test(stockId)) {
      patchRow(row.key, { error: "請輸入 4～6 碼台股代號", dirty: row.dirty });
      return;
    }

    const parsed = parseDraft(row);
    if (parsed.emptied) {
      await removeRow(row, { confirm: false });
      return;
    }
    if (!parsed.cashOk && !parsed.marginOk) {
      patchRow(row.key, {
        error: "請至少完整填寫現股（股）或融資（張）與均價",
        dirty: true,
      });
      return;
    }

    patchRow(row.key, { saving: true, dirty: true, error: "", notice: "" });
    try {
      const response = await fetch("/api/holdings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stockId,
          ...(parsed.cashOk
            ? {
                cashShareCount: parsed.cashShares,
                cashAvgCost: parsed.cashCost,
              }
            : {}),
          ...(parsed.marginOk
            ? {
                marginLotCount: parsed.marginLots,
                marginAvgCost: parsed.marginCost,
              }
            : {}),
        }),
      });
      const payload = (await response.json()) as {
        holding?: ListedHolding & { updatedAt?: string };
        error?: string;
      };
      if (!response.ok || !payload.holding) {
        patchRow(row.key, {
          saving: false,
          dirty: true,
          error: payload.error ?? "儲存失敗",
        });
        return;
      }

      const next = holdingToDraft({
        stockId: payload.holding.stockId,
        shareCount: payload.holding.shareCount,
        avgCost: payload.holding.avgCost,
        usesMargin: payload.holding.usesMargin,
        cashShareCount: payload.holding.cashShareCount,
        cashAvgCost: payload.holding.cashAvgCost,
        marginShareCount: payload.holding.marginShareCount,
        marginAvgCost: payload.holding.marginAvgCost,
        updatedAt: payload.holding.updatedAt,
      });
      next.notice = "已更新";
      setRows((prev) => {
        const withoutDup = prev.filter(
          (item) => item.key !== row.key && item.stockId !== stockId,
        );
        return [...withoutDup, next].sort((a, b) =>
          a.stockId.localeCompare(b.stockId, "zh-TW"),
        );
      });
    } catch {
      patchRow(row.key, { saving: false, dirty: true, error: "儲存失敗" });
    }
  }

  async function removeRow(
    row: HoldingDraft,
    options?: { confirm?: boolean },
  ) {
    const stockId = row.stockId.trim();
    const needsConfirm = options?.confirm !== false;
    if (!stockId || !/^\d{4,6}$/.test(stockId)) {
      setRows((prev) => prev.filter((item) => item.key !== row.key));
      return;
    }
    if (
      needsConfirm &&
      !window.confirm(`確定移除 ${stockId} 的持股紀錄？（賣光後可刪除）`)
    ) {
      return;
    }

    patchRow(row.key, { removing: true, error: "", notice: "" });
    try {
      const response = await fetch(
        `/api/holdings?stockId=${encodeURIComponent(stockId)}`,
        { method: "DELETE" },
      );
      const payload = (await response.json()) as { error?: string };
      if (!response.ok && response.status !== 404) {
        patchRow(row.key, {
          removing: false,
          dirty: true,
          error: payload.error ?? "刪除失敗",
        });
        return;
      }
      setRows((prev) => prev.filter((item) => item.key !== row.key));
    } catch {
      patchRow(row.key, { removing: false, dirty: true, error: "刪除失敗" });
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>, row: HoldingDraft) {
    event.preventDefault();
    await saveRow(row);
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">我的持股</h2>
            <p className="mt-1 text-sm text-zinc-500">
              維護帳號內剩餘股數與均價。賣出一部分就改數字；賣光可清空欄位儲存或直接移除。籌碼報告勾選「有持股」時會自動帶入這裡的資料。組合盤點請到「台股籌碼報告」按「今日持股盤點」。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void reload()}
              disabled={loading}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              重新載入
            </button>
            <button
              type="button"
              onClick={addRow}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
            >
              新增持股
            </button>
          </div>
        </div>

        {loadError ? (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{loadError}</p>
        ) : null}
        {loading ? (
          <p className="mt-6 text-sm text-zinc-500">載入持股中…</p>
        ) : rows.length === 0 ? (
          <p className="mt-6 text-sm text-zinc-500">
            尚無持股。點「新增持股」登記股號、剩餘股數與均價。
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {rows.map((row) => {
              const parts: string[] = [];
              if (row.cashShareCount) {
                parts.push(
                  `現股 ${Number(row.cashShareCount).toLocaleString("zh-TW")} 股` +
                    (row.cashAvgCost ? ` @ ${row.cashAvgCost}` : ""),
                );
              }
              if (row.marginLotCount) {
                const lots = Number(row.marginLotCount);
                const marginShares = Number.isFinite(lots)
                  ? lots * SHARES_PER_LOT
                  : undefined;
                parts.push(
                  `融資 ${
                    marginShares != null
                      ? formatMarginQuantity(marginShares)
                      : `${row.marginLotCount} 張`
                  }` + (row.marginAvgCost ? ` @ ${row.marginAvgCost}` : ""),
                );
              }
              const summary =
                row.shareCount && row.avgCost
                  ? `${parts.length ? `${parts.join(" · ")} · ` : ""}合計 ${row.shareCount.toLocaleString("zh-TW")} 股 · 均價 ${row.avgCost.toLocaleString(
                      "zh-TW",
                      { maximumFractionDigits: 4 },
                    )} 元`
                  : parts.length
                    ? parts.join(" · ")
                    : "尚未儲存";
              return (
                <li
                  key={row.key}
                  className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <form
                    onSubmit={(event) => void onSubmit(event, row)}
                    className="space-y-3"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                      <input
                        value={row.stockId}
                        onChange={(event) =>
                          patchRow(row.key, {
                            stockId: event.target.value.trim(),
                            dirty: true,
                          })
                        }
                        placeholder="股號（如 2330）"
                        inputMode="numeric"
                        required
                        title="4～6 碼台股代號"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 sm:max-w-[9rem] dark:border-zinc-700 dark:bg-black"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-zinc-500">
                          現股
                        </span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={row.cashShareCount}
                          onChange={(event) =>
                            patchRow(row.key, {
                              cashShareCount: event.target.value,
                              dirty: true,
                            })
                          }
                          placeholder="剩餘股數"
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 sm:max-w-[8rem] dark:border-zinc-700 dark:bg-black"
                        />
                        <input
                          type="number"
                          min={0.01}
                          step={0.01}
                          value={row.cashAvgCost}
                          onChange={(event) =>
                            patchRow(row.key, {
                              cashAvgCost: event.target.value,
                              dirty: true,
                            })
                          }
                          placeholder="現股均價"
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 sm:max-w-[8rem] dark:border-zinc-700 dark:bg-black"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-zinc-500">
                          融資
                        </span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={row.marginLotCount}
                          onChange={(event) =>
                            patchRow(row.key, {
                              marginLotCount: event.target.value,
                              dirty: true,
                            })
                          }
                          placeholder="剩餘張數"
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 sm:max-w-[8rem] dark:border-zinc-700 dark:bg-black"
                        />
                        <input
                          type="number"
                          min={0.01}
                          step={0.01}
                          value={row.marginAvgCost}
                          onChange={(event) =>
                            patchRow(row.key, {
                              marginAvgCost: event.target.value,
                              dirty: true,
                            })
                          }
                          placeholder="融資均價"
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 sm:max-w-[8rem] dark:border-zinc-700 dark:bg-black"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-xs text-zinc-500">
                        <p>{summary}</p>
                        {row.updatedAt ? (
                          <p>更新於 {formatUpdatedAt(row.updatedAt)}</p>
                        ) : null}
                        {row.notice ? (
                          <p className="text-emerald-600 dark:text-emerald-400">
                            {row.notice}
                          </p>
                        ) : null}
                        {row.error ? (
                          <p className="text-red-600 dark:text-red-400">
                            {row.error}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={row.saving || row.removing || !row.dirty}
                          className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
                        >
                          {row.saving ? "儲存中…" : "儲存"}
                        </button>
                        <button
                          type="button"
                          disabled={row.saving || row.removing}
                          onClick={() => void removeRow(row)}
                          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900"
                        >
                          {row.removing ? "移除中…" : "移除（已賣光）"}
                        </button>
                      </div>
                    </div>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
