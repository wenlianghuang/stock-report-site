export type SummaryTone = "bullish" | "bearish" | "neutral" | "info";

export type SignalMatrixRow = {
  category: "technical" | "chip" | "market";
  label: string;
  value: string;
  tone: SummaryTone;
};

export type SummaryNewsItem = {
  date: string;
  title: string;
  category: string;
  summary: string;
};

export type SummaryScenario = {
  title?: string;
  content: string;
};

export type InstitutionalFlowDay = {
  date: string;
  foreign?: number;
  trust?: number;
  dealer?: number;
  major?: number | null;
};

export type BaseRateHorizon = {
  p_up?: number | null;
  excess?: number | null;
  n?: number;
  /** False when p_up is near the all-market baseline (no clear hit-rate edge). */
  hit_edge?: boolean | null;
};

export type BaseRateRow = {
  key: string;
  dimension: string;
  state: string;
  h3: BaseRateHorizon;
  h5: BaseRateHorizon;
  sample_n: number;
  confidence: string;
};

export type BaseRateTable = {
  title: string;
  note: string;
  rows: BaseRateRow[];
  edge?: number | null;
  tilt?: string;
  tilt_note?: string;
  /** False when matched buckets lack a clear win-vs-market edge. */
  hit_rate_has_edge?: boolean | null;
  columns?: {
    p_up?: string;
    excess?: string;
  };
};

export type MarketSummary = {
  version: number;
  stock_id: string;
  stock_name: string;
  trade_date: string;
  signal_matrix: SignalMatrixRow[];
  key_metrics: {
    close?: number;
    today_change_pct?: number;
    period_return_pct?: number;
    foreign_net_lots?: number;
    trust_net_lots?: number;
    dealer_net_lots?: number;
    major_net_lots?: number;
    volume_today_lots?: number;
    market_change_pct?: number;
  };
  institutional_flow: InstitutionalFlowDay[];
  news: SummaryNewsItem[];
  narrative: {
    today_chip?: string | null;
    trend?: string | null;
    cross_points: string[];
    scenarios: SummaryScenario[];
    watch_items: string[];
  };
  anchors: string[];
  base_rate?: BaseRateTable | null;
};

export type PositionScenarioPlan = {
  rank: string;
  label: string;
  weight_pct: number;
  action: string;
  trigger_hint: string;
};

export type PositionLegSummary = {
  shares?: number;
  avg_cost?: number;
  unrealized_pnl_pct?: number | null;
  pnl_bucket?: string;
  pnl_bucket_label?: string;
  position_bias?: string;
  position_bias_label?: string;
  uses_margin?: boolean;
  maintenance_rate_pct?: number | null;
  distance_to_call_pp?: number | null;
  margin_call_price?: number | null;
  distance_to_call_price_pct?: number | null;
  margin_pressure_zone?: string;
  margin_pressure_label?: string;
};

export type PositionSummary = {
  version: number;
  unrealized_pnl_pct?: number | null;
  pnl_bucket?: string;
  pnl_bucket_label?: string;
  position_bias?: string;
  position_bias_label?: string;
  avg_cost?: number;
  shares?: number;
  uses_margin?: boolean;
  maintenance_rate_pct?: number | null;
  distance_to_call_pp?: number | null;
  margin_call_price?: number | null;
  distance_to_call_price_pct?: number | null;
  margin_pressure_zone?: string;
  margin_pressure_label?: string;
  priority?: string;
  priority_label?: string;
  synthesis_hint?: string;
  cash?: PositionLegSummary | null;
  margin?: PositionLegSummary | null;
  scenario_plan: PositionScenarioPlan[];
  narrative: {
    position_status?: string | null;
    market_summary?: string | null;
    cross_points: string[];
    scenarios: SummaryScenario[];
    risk_items: string[];
  };
  anchors: string[];
};

export type ReportSummaryJson = {
  market: MarketSummary;
  position?: PositionSummary;
};

export type ReportStatus =
  | "queued"
  | "fetching"
  | "gating"
  | "positioning"
  | "done"
  | "failed";

export type ChipFacts = {
  stock_id?: string;
  stock_name?: string;
  trade_date?: string;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  close?: number | null;
  today_change_pct?: number | null;
  ma5?: number | null;
  ma10?: number | null;
  ma20?: number | null;
  close_vs_ma5_pct?: number | null;
  close_vs_ma10_pct?: number | null;
  close_vs_ma20_pct?: number | null;
  foreign_net_lots?: number | null;
  trust_net_lots?: number | null;
  dealer_net_lots?: number | null;
  major_net_lots?: number | null;
  major_available?: boolean;
  major_volume_pct?: number | null;
  margin_today_lots?: number | null;
  margin_today_delta_lots?: number | null;
  short_today_lots?: number | null;
  short_today_delta_lots?: number | null;
  volume_today_lots?: number | null;
  day_trade_volume_lots?: number | null;
  day_trade_ratio_pct?: number | null;
  borrow_sell_today_lots?: number | null;
  borrow_return_lots?: number | null;
  lookback_days?: number | null;
  lookback_start?: string;
  period_return_pct?: number | null;
  foreign_cum_lots?: number | null;
  trust_cum_lots?: number | null;
  dealer_cum_lots?: number | null;
  major_cum_lots?: number | null;
  major_history_days?: number | null;
  margin_delta_lots?: number | null;
  short_delta_lots?: number | null;
  avg_volume_lots?: number | null;
  avg_day_trade_ratio_pct?: number | null;
  price_trend?: string;
  ma5_position?: string;
  ma10_position?: string;
  ma20_position?: string;
  ma_alignment?: string;
  ma_short_alignment?: string;
  ma_mid_alignment?: string;
  ma_stack?: string;
  ma20_slope?: string;
  ma20_slope_pct?: number | null;
  rsi_14?: number | null;
  rsi_zone?: string;
  atr_14?: number | null;
  atr_pct?: number | null;
  adx_14?: number | null;
  trend_strength?: string;
  volatility_regime?: string;
  margin_short_ratio_pct?: number | null;
  margin_short_ratio_zone?: string;
  margin_momentum_pct?: number | null;
  margin_momentum?: string;
  high_20d?: number | null;
  low_20d?: number | null;
  institutional_consensus?: string;
  chip_regime?: string;
  volume_anomaly?: string;
  rs_today?: string;
  rs_period?: string;
  market_close?: number | null;
  market_change_pct?: number | null;
  market_period_return_pct?: number | null;
  market_trend?: string;
  market_ma5?: number | null;
  market_ma20?: number | null;
  market_close_vs_ma5_pct?: number | null;
  market_close_vs_ma20_pct?: number | null;
  market_ma5_position?: string;
  market_ma20_position?: string;
  divergences?: string[];
  anchors?: string[];
};

export type HistoryDay = {
  date: string;
  close: number;
  open?: number;
  high?: number;
  low?: number;
  volume?: number;
  change_pct?: number;
};

export type ReportRecord = {
  id: string;
  userId: string;
  stockId: string;
  stockName?: string;
  agentJobId: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  tradeDate?: string;
  error?: string;
  markdown?: string;
  isHolding: boolean;
  shareCount?: number;
  avgCost?: number;
  usesMargin?: boolean;
  cashShareCount?: number;
  cashAvgCost?: number;
  marginShareCount?: number;
  marginAvgCost?: number;
  positionMarkdown?: string;
  factsJson?: ChipFacts;
  historyJson?: HistoryDay[];
  summaryJson?: ReportSummaryJson;
};

export type ReportRow = {
  id: string;
  user_id: string;
  stock_id: string;
  stock_name: string | null;
  agent_job_id: string;
  status: ReportStatus;
  trade_date: string | null;
  error: string | null;
  markdown: string | null;
  is_holding: boolean;
  share_count: number | null;
  avg_cost: number | null;
  uses_margin?: boolean;
  cash_share_count?: number | null;
  cash_avg_cost?: number | null;
  margin_share_count?: number | null;
  margin_avg_cost?: number | null;
  position_markdown: string | null;
  facts_json: ChipFacts | null;
  history_json: HistoryDay[] | null;
  summary_json: ReportSummaryJson | null;
  created_at: string;
  updated_at: string;
};

export type PortfolioProfile = "conservative" | "balanced" | "aggressive";

export type PortfolioMode = "beginner" | "theme";

export type PortfolioThemeId = "financials" | "thermal" | "ai" | string;

export type PortfolioThemeMeta = {
  id: string;
  label: string;
  style: string;
  risk_hint: string;
};

export type PortfolioHolding = {
  stock_id: string;
  name: string;
  asset_class: string;
  category: string;
  sector: string;
  sector_label?: string;
  role: "core" | "satellite" | "theme";
  weight_pct: number;
  score: number;
  close_price?: number | null;
  allocation_twd?: number | null;
  est_shares?: number | null;
  rationale_tags: string[];
  chip_summary?: string;
  themes?: string[];
};

export type PortfolioExcluded = {
  stock_id: string;
  name: string;
  reason: string;
};

export type PortfolioFacts = {
  profile: string;
  profile_label: string;
  risk_label: string;
  trade_date?: string;
  holdings: PortfolioHolding[];
  num_holdings: number;
  max_single_weight: number;
  etf_weight_pct: number;
  top_sector?: string;
  top_sector_label?: string;
  top_sector_weight_pct: number;
  expected_volatility_level: string;
  diversification_ok: boolean;
  amount_twd?: number | null;
  warnings: string[];
  excluded: PortfolioExcluded[];
  anchors: string[];
  mode?: PortfolioMode;
  themes?: string[];
  theme_labels?: string[];
};

export type PortfolioResult = {
  facts: PortfolioFacts;
  narrative: string | null;
  has_narrative: boolean;
  generated_via: "agy" | "rules";
  artifact_key?: string;
};

export type PortfolioJobStatus =
  | "queued"
  | "fetching"
  | "gating"
  | "positioning"
  | "done"
  | "failed";

export type PortfolioRecord = {
  id: string;
  userId: string;
  agentJobId: string;
  status: PortfolioJobStatus;
  mode: PortfolioMode;
  profile: string;
  themes: string[];
  amount: number;
  tradeDate?: string;
  error?: string;
  narrative?: string;
  factsJson?: PortfolioFacts;
  generatedVia?: "agy" | "rules";
  createdAt: string;
  updatedAt: string;
};

export type PortfolioRow = {
  id: string;
  user_id: string;
  agent_job_id: string;
  status: PortfolioJobStatus;
  mode: PortfolioMode | null;
  profile: string;
  themes: string[] | null;
  amount: number;
  trade_date: string | null;
  error: string | null;
  narrative: string | null;
  facts_json: PortfolioFacts | null;
  generated_via: "agy" | "rules" | null;
  created_at: string;
  updated_at: string;
};

export type PortfolioJob = {
  id: string;
  profile: string;
  status: PortfolioJobStatus;
  created_at: string;
  updated_at: string;
  amount?: number | null;
  requested_trade_date?: string | null;
  trade_date?: string | null;
  error?: string | null;
  portfolio?: PortfolioResult | null;
  skip_pdf?: boolean;
  mode?: PortfolioMode;
  themes?: string[];
};

export type AgentJob = {
  id: string;
  stock_id: string;
  stock_name?: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
  requested_trade_date?: string | null;
  trade_date?: string | null;
  error?: string | null;
  markdown?: string | null;
  position_markdown?: string | null;
  md_path?: string | null;
  csv_path?: string | null;
  facts_json?: ChipFacts | null;
  history_json?: HistoryDay[] | null;
  summary_json?: ReportSummaryJson | null;
  is_holding?: boolean;
  share_count?: number | null;
  avg_cost?: number | null;
  uses_margin?: boolean;
  cash_share_count?: number | null;
  cash_avg_cost?: number | null;
  margin_share_count?: number | null;
  margin_avg_cost?: number | null;
};

export type HoldingRecord = {
  id: string;
  userId: string;
  stockId: string;
  shareCount: number;
  avgCost: number;
  usesMargin: boolean;
  cashShareCount?: number;
  cashAvgCost?: number;
  marginShareCount?: number;
  marginAvgCost?: number;
  createdAt: string;
  updatedAt: string;
};

export type HoldingRow = {
  id: string;
  user_id: string;
  stock_id: string;
  share_count: number;
  avg_cost: number;
  uses_margin?: boolean;
  cash_share_count?: number | null;
  cash_avg_cost?: number | null;
  margin_share_count?: number | null;
  margin_avg_cost?: number | null;
  created_at: string;
  updated_at: string;
};

export function rowToReport(row: ReportRow): ReportRecord {
  return {
    id: row.id,
    userId: row.user_id,
    stockId: row.stock_id,
    stockName: row.stock_name ?? undefined,
    agentJobId: row.agent_job_id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tradeDate: row.trade_date ?? undefined,
    error: row.error ?? undefined,
    markdown: row.markdown ?? undefined,
    isHolding: row.is_holding,
    shareCount: row.share_count ?? undefined,
    avgCost: row.avg_cost ?? undefined,
    usesMargin: row.uses_margin ?? false,
    cashShareCount: row.cash_share_count ?? undefined,
    cashAvgCost:
      row.cash_avg_cost != null ? Number(row.cash_avg_cost) : undefined,
    marginShareCount: row.margin_share_count ?? undefined,
    marginAvgCost:
      row.margin_avg_cost != null ? Number(row.margin_avg_cost) : undefined,
    positionMarkdown: row.position_markdown ?? undefined,
    factsJson: row.facts_json ?? undefined,
    historyJson: row.history_json ?? undefined,
    summaryJson: row.summary_json ?? undefined,
  };
}

export function rowToHolding(row: HoldingRow): HoldingRecord {
  return {
    id: row.id,
    userId: row.user_id,
    stockId: row.stock_id,
    shareCount: row.share_count,
    avgCost: Number(row.avg_cost),
    usesMargin: row.uses_margin ?? false,
    cashShareCount: row.cash_share_count ?? undefined,
    cashAvgCost:
      row.cash_avg_cost != null ? Number(row.cash_avg_cost) : undefined,
    marginShareCount: row.margin_share_count ?? undefined,
    marginAvgCost:
      row.margin_avg_cost != null ? Number(row.margin_avg_cost) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToPortfolio(row: PortfolioRow): PortfolioRecord {
  const themes = Array.isArray(row.themes)
    ? row.themes.map((item) => String(item))
    : [];
  return {
    id: row.id,
    userId: row.user_id,
    agentJobId: row.agent_job_id,
    status: row.status,
    mode: row.mode === "theme" ? "theme" : "beginner",
    profile: row.profile,
    themes,
    amount: row.amount,
    tradeDate: row.trade_date ?? undefined,
    error: row.error ?? undefined,
    narrative: row.narrative ?? undefined,
    factsJson: row.facts_json ?? undefined,
    generatedVia: row.generated_via ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function portfolioRecordToResult(
  record: PortfolioRecord,
): PortfolioResult | null {
  if (!record.factsJson) {
    return null;
  }
  return {
    facts: record.factsJson,
    narrative: record.narrative ?? null,
    has_narrative: Boolean(record.narrative),
    generated_via: record.generatedVia ?? "rules",
  };
}

export type MarketWeekLeader = {
  stock_id: string;
  name: string;
  week_return_pct?: number;
  excess_vs_taiex_pct?: number | null;
  contribution_score?: number | null;
};

export type MarketWeekSector = {
  index_id?: string;
  name: string;
  week_return_pct?: number;
  excess_vs_taiex_pct?: number | null;
};

export type MarketWeekNewsItem = {
  title: string;
  stock_id?: string | null;
  name?: string | null;
  related_sector?: string | null;
  date?: string | null;
  publisher?: string | null;
};

export type MarketWeekUs = {
  available?: boolean;
  source?: string;
  calendar_start?: string | null;
  calendar_end?: string | null;
  indices?: {
    IXIC?: {
      symbol?: string;
      name?: string;
      week_return_pct?: number | null;
      session_count?: number;
    } | null;
    SOX?: {
      symbol?: string;
      name?: string;
      week_return_pct?: number | null;
      session_count?: number;
    } | null;
  };
  alignment?: {
    ixic_vs_taiex?: string;
    sox_vs_tw_semi?: string;
  };
  gaps?: {
    ixic_minus_taiex_pct?: number | null;
    sox_minus_tw_semi_pct?: number | null;
  };
  tw_semi_week_return_pct?: number | null;
  /** summary-only flattened fields */
  ixic_week_return_pct?: number | null;
  sox_week_return_pct?: number | null;
  ixic_vs_taiex?: string;
  sox_vs_tw_semi?: string;
};

export type MarketWeekFacts = {
  week_start: string;
  week_end: string;
  trading_days: string[];
  resolved_as_of?: string;
  cutover_applied?: boolean;
  market?: {
    week_return_pct?: number | null;
    last_close?: number | null;
    first_close?: number | null;
    week_high?: number | null;
    week_low?: number | null;
    close_in_week_range_pct?: number | null;
  };
  leaders?: {
    top?: MarketWeekLeader[];
    bottom?: MarketWeekLeader[];
  };
  sectors?: {
    universe?: string;
    strong?: MarketWeekSector[];
    weak?: MarketWeekSector[];
    semiconductor_week_return_pct?: number | null;
  };
  us?: MarketWeekUs;
  anchors?: string[];
  news_titles?: string[];
  news_items?: MarketWeekNewsItem[];
};

export type MarketWeekSummary = {
  version?: number;
  kind?: string;
  week_start?: string;
  week_end?: string;
  market?: {
    week_return_pct?: number | null;
    tone?: string;
    last_close?: number | null;
    headline?: string;
  };
  leaders?: {
    top?: MarketWeekLeader[];
    bottom?: MarketWeekLeader[];
  };
  sectors?: {
    strong?: MarketWeekSector[];
    weak?: MarketWeekSector[];
  };
  us?: MarketWeekUs;
  scenarios?: string;
  cross?: string;
  watch?: string;
  anchors?: string[];
  news_titles?: string[];
  news_items?: MarketWeekNewsItem[];
};

export type MarketWeeklyJob = {
  id: string;
  status: string;
  week_start?: string | null;
  week_end?: string | null;
  as_of?: string | null;
  error?: string | null;
  facts?: MarketWeekFacts | null;
  summary?: MarketWeekSummary | null;
  markdown?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type MarketWeeklyRecord = {
  id: string;
  userId: string;
  agentJobId: string;
  status: "queued" | "gating" | "done" | "failed";
  weekStart?: string;
  weekEnd?: string;
  error?: string;
  markdown?: string;
  factsJson?: MarketWeekFacts;
  summaryJson?: MarketWeekSummary;
  createdAt: string;
  updatedAt: string;
};

export type MarketWeeklyRow = {
  id: string;
  user_id: string;
  agent_job_id: string;
  status: MarketWeeklyRecord["status"];
  week_start: string | null;
  week_end: string | null;
  error: string | null;
  markdown: string | null;
  facts_json: MarketWeekFacts | null;
  summary_json: MarketWeekSummary | null;
  created_at: string;
  updated_at: string;
};

export function rowToMarketWeekly(row: MarketWeeklyRow): MarketWeeklyRecord {
  return {
    id: row.id,
    userId: row.user_id,
    agentJobId: row.agent_job_id,
    status: row.status,
    weekStart: row.week_start ?? undefined,
    weekEnd: row.week_end ?? undefined,
    error: row.error ?? undefined,
    markdown: row.markdown ?? undefined,
    factsJson: row.facts_json ?? undefined,
    summaryJson: row.summary_json ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type MarketDayFacts = {
  trade_date: string;
  for_session: string;
  prior_trade_date?: string | null;
  lookback_days?: string[];
  resolved_as_of?: string;
  cutover_applied?: boolean;
  bias_hint?: string;
  market?: {
    day_return_pct?: number | null;
    close?: number | null;
    prior_close?: number | null;
    high?: number | null;
    low?: number | null;
    close_in_day_range_pct?: number | null;
  };
  volume?: {
    volume?: number | null;
    avg5?: number | null;
    avg20?: number | null;
    vs_avg5_ratio?: number | null;
    regime?: string;
  };
  institutional?: {
    available?: boolean;
    /** Net buy/sell in TWD (元); FinMind total-market series. Display as 億元. */
    foreign_net?: number | null;
    trust_net?: number | null;
    dealer_net?: number | null;
    total_net?: number | null;
    consensus?: string;
    consensus_label?: string;
    /** Always "twd" for market-wide institutional amounts. */
    unit?: string;
  };
  technical?: {
    ma5?: number | null;
    ma20?: number | null;
    vs_ma5?: string;
    vs_ma20?: string;
    close_in_day_range_pct?: number | null;
  };
  tsmc?: {
    available?: boolean;
    stock_id?: string;
    name?: string;
    close?: number | null;
    day_return_pct?: number | null;
  };
  us?: {
    available?: boolean;
    as_of?: string | null;
    cutover_passed?: boolean | null;
    indices?: {
      IXIC?: { day_return_pct?: number | null; session_date?: string } | null;
      SOX?: { day_return_pct?: number | null; session_date?: string } | null;
    };
    alignment?: {
      ixic_vs_taiex?: string;
      sox_vs_tsmc?: string;
    };
    gaps?: {
      ixic_minus_taiex_pct?: number | null;
      sox_minus_tsmc_pct?: number | null;
    };
    ixic_day_return_pct?: number | null;
    sox_day_return_pct?: number | null;
    ixic_session_date?: string | null;
    sox_session_date?: string | null;
    ixic_vs_taiex?: string;
    sox_vs_tsmc?: string;
  };
  tx_night?: {
    available?: boolean;
    contract_month?: string | null;
    session_window?: string | null;
    attribution_date?: string | null;
    close?: number | null;
    change?: number | null;
    change_pct?: number | null;
    volume?: number | null;
    alignment_vs_ixic?: string | null;
    prior_settlement?: number | null;
    prior_regular?: {
      trade_date?: string;
      contract_month?: string;
      close?: number | null;
      settlement?: number | null;
    } | null;
  };
  anchors?: string[];
};

export type MarketDaySummary = {
  version?: number;
  kind?: string;
  trade_date?: string;
  for_session?: string;
  bias_hint?: string;
  market?: {
    day_return_pct?: number | null;
    tone?: string;
    close?: number | null;
    close_in_day_range_pct?: number | null;
    headline?: string;
  };
  volume?: MarketDayFacts["volume"];
  institutional?: MarketDayFacts["institutional"];
  technical?: MarketDayFacts["technical"];
  tsmc?: MarketDayFacts["tsmc"];
  us?: MarketDayFacts["us"];
  tx_night?: MarketDayFacts["tx_night"];
  bias?: string;
  dashboard?: string;
  external?: string;
  anchors?: string[];
};

export type MarketDailyJob = {
  id: string;
  status: string;
  trade_date?: string | null;
  for_session?: string | null;
  as_of?: string | null;
  error?: string | null;
  facts?: MarketDayFacts | null;
  summary?: MarketDaySummary | null;
  markdown?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type MarketDailyChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

export type MarketDailyChatResult = {
  reply: string;
  intent: string;
  source: string;
  sources_used?: string[];
  factual_slot?: string | null;
  has_holdings: boolean;
  trade_date?: string | null;
  for_session?: string | null;
  bias_hint?: string | null;
};

export type MarketDailyRecord = {
  id: string;
  userId: string;
  agentJobId: string;
  status: "queued" | "gating" | "done" | "failed";
  tradeDate?: string;
  forSession?: string;
  error?: string;
  markdown?: string;
  factsJson?: MarketDayFacts;
  summaryJson?: MarketDaySummary;
  createdAt: string;
  updatedAt: string;
};

export type MarketCloseLeader = {
  stock_id: string;
  name: string;
  close?: number | null;
  day_return_pct?: number | null;
  price_status?: string;
  foreign_net_lots?: number | null;
  trust_net_lots?: number | null;
  dealer_net_lots?: number | null;
  institutional_status?: string;
};

export type MarketCloseFacts = {
  trade_date?: string;
  cutover?: string;
  market?: {
    available?: boolean;
    close?: number | null;
    day_return_pct?: number | null;
    close_in_day_range_pct?: number | null;
    open?: number | null;
    high?: number | null;
    low?: number | null;
  };
  volume?: {
    available?: boolean;
    vs_avg5_ratio?: number | null;
    regime?: string | null;
  };
  institutional?: {
    available?: boolean;
    consensus?: string;
    consensus_label?: string;
    foreign_net?: number | null;
    trust_net?: number | null;
    dealer_net?: number | null;
    total_net?: number | null;
  };
  leaders?: MarketCloseLeader[];
  news_titles?: string[];
  news_items?: Array<{
    title: string;
    stock_id?: string;
    name?: string;
    publisher?: string | null;
    date?: string | null;
  }>;
};

export type MarketCloseJob = {
  id: string;
  status: string;
  trade_date?: string | null;
  as_of?: string | null;
  error?: string | null;
  facts?: MarketCloseFacts | null;
  summary?: MarketCloseFacts | null;
  markdown?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type MarketCloseRecord = {
  id: string;
  userId: string;
  agentJobId: string;
  status: "queued" | "gating" | "done" | "failed";
  tradeDate?: string;
  error?: string;
  markdown?: string;
  factsJson?: MarketCloseFacts;
  summaryJson?: MarketCloseFacts;
  createdAt: string;
  updatedAt: string;
};

export type MarketDailyRow = {
  id: string;
  user_id: string;
  agent_job_id: string;
  status: MarketDailyRecord["status"];
  trade_date: string | null;
  for_session: string | null;
  error: string | null;
  markdown: string | null;
  facts_json: MarketDayFacts | null;
  summary_json: MarketDaySummary | null;
  created_at: string;
  updated_at: string;
};

export type ConceptNewsTheme = {
  theme_id: string;
  label: string;
  member_count: number;
};

export type ConceptNewsReportMeta = {
  date: string;
  label: string;
  has_events: boolean;
  has_summary: boolean;
  event_count: number;
};

export type ConceptNewsEventSource = {
  title: string;
  url: string;
  publisher: string;
  published: string;
  summary: string;
};

export type ConceptNewsEvent = {
  event_id: string;
  title: string;
  published: string;
  mentioned_ids: string[];
  theme_only: boolean;
  sources: ConceptNewsEventSource[];
};

export type ConceptNewsEventTable = {
  theme_id?: string;
  label?: string;
  as_of?: string;
  events: ConceptNewsEvent[];
};

export type ConceptNewsReport = {
  theme_id: string;
  label: string;
  date: string;
  has_events: boolean;
  has_summary: boolean;
  event_count: number;
  summary: string | null;
  events: ConceptNewsEventTable | null;
};

export type ConceptNewsJob = {
  id: string;
  status: string;
  theme_id: string;
  label?: string | null;
  as_of?: string | null;
  error?: string | null;
  searched?: boolean;
  reused?: boolean;
  summary?: string | null;
  events?: ConceptNewsEventTable | null;
  created_at?: string;
  updated_at?: string;
};

export type ConceptNewsAnswer = {
  theme_id: string;
  date: string;
  answer: string;
  found: boolean;
  event_ids: string[];
};

export type HoldingsBriefingRankRow = {
  stock_id: string;
  stock_name: string;
  rank: number;
  score: number;
  disposition: string;
  position_bias: string;
  pnl_bucket: string;
  margin_pressure_zone: string;
  primary_action: string;
  veto?: boolean;
  veto_reasons?: string[];
  notes?: string[];
  unrealized_pnl_pct?: number | null;
};

export type HoldingsBriefingRank = {
  trade_date: string;
  bias_hint: string;
  bias_hint_zh?: string;
  market_notes?: string[];
  rows: HoldingsBriefingRankRow[];
};

export type HoldingsBriefingJob = {
  id: string;
  status: string;
  trade_date?: string | null;
  bias_hint?: string | null;
  subject?: string | null;
  markdown?: string | null;
  md_path?: string | null;
  rank?: HoldingsBriefingRank | null;
  stock_errors?: Array<{ stock_id: string; error: string }>;
  progress?: string | null;
  error?: string | null;
  created_at?: string;
  updated_at?: string;
};

export function rowToMarketDaily(row: MarketDailyRow): MarketDailyRecord {
  return {
    id: row.id,
    userId: row.user_id,
    agentJobId: row.agent_job_id,
    status: row.status,
    tradeDate: row.trade_date ?? undefined,
    forSession: row.for_session ?? undefined,
    error: row.error ?? undefined,
    markdown: row.markdown ?? undefined,
    factsJson: row.facts_json ?? undefined,
    summaryJson: row.summary_json ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
