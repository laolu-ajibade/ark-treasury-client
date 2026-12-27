"use client";

import { LumiMascot } from "@/components/shared/lumi-mascot";
import { MetricCard } from "@/components/shared/metric-card";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { SourceEmailDrawer } from "@/components/shared/source-email-drawer";
import {
  useAskIntelligence,
  useIntelligenceSummary,
  usePortfolioSummary,
} from "@/hooks/useTreasury";
import type { IntelligenceAnswer } from "@/types";
import { formatCurrency } from "@/utils/currency";
import {
  AlertTriangle,
  ArrowDownUp,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Loader2,
  Maximize2,
  Minimize2,
  Printer,
  RotateCcw,
  Send,
  Wallet,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useRef, useState } from "react";

interface LumiPromptItem {
  title: string;
  subtitle: string;
  prompt: string;
  icon: "alert" | "chart" | "wallet" | "flow" | "building";
}

interface ChatTurn {
  id: string;
  question: string;
  timestamp: string;
  result?: IntelligenceAnswer;
}

const PROMPT_SETS: ReadonlyArray<ReadonlyArray<LumiPromptItem>> = [
  [
    {
      title: "Why did Alpha Commodities drop below its liquidity floor?",
      subtitle: "Trace the exact debit and balance breach",
      prompt: "Why did Alpha Commodities drop below its liquidity floor?",
      icon: "alert",
    },
    {
      title: "What are the largest outgoing transfers for Horizon Trading?",
      subtitle: "Review high-value debits and counterparties",
      prompt: "What are the largest outgoing transfers for Horizon Trading?",
      icon: "flow",
    },
    {
      title: "Summarize verified inflows and top counterparties",
      subtitle: "Portfolio-wide credits and cash concentration",
      prompt: "Summarize verified inflows and top counterparties across both accounts.",
      icon: "chart",
    },
    {
      title: "How much net cash flow came in across all accounts?",
      subtitle: "Compare total inflows against total outflows",
      prompt: "How much net cash flow came in across all accounts?",
      icon: "wallet",
    },
  ],
  [
    {
      title: "Which accounts currently have open risk alerts?",
      subtitle: "Check liquidity floor breaches and large transfers",
      prompt: "Which accounts currently have open risk alerts and why?",
      icon: "alert",
    },
    {
      title: "Compare estimated balances vs bank-reported balances",
      subtitle: "Spot any reconciliation variance across accounts",
      prompt: "Compare estimated balances against bank-reported balances across all accounts.",
      icon: "building",
    },
    {
      title: "Who are our top 5 outflow counterparties?",
      subtitle: "Identify where the most cash is leaving",
      prompt: "Who are our top 5 outflow counterparties and how much was paid to each?",
      icon: "flow",
    },
    {
      title: "Give me an executive treasury briefing",
      subtitle: "Concise summary of liquidity, risks, and actions",
      prompt: "Give me an executive treasury briefing with recommended actions.",
      icon: "chart",
    },
  ],
];

function PromptIcon({ type }: { type: LumiPromptItem["icon"] }) {
  if (type === "alert") return <AlertTriangle className="w-4 h-4" />;
  if (type === "chart") return <BarChart3 className="w-4 h-4" />;
  if (type === "wallet") return <Wallet className="w-4 h-4" />;
  if (type === "building") return <Building2 className="w-4 h-4" />;
  return <ArrowDownUp className="w-4 h-4" />;
}

function formatCurrentTimeLabel(): string {
  const wat = new Date(Date.now() + 60 * 60 * 1000);
  const hh = String(wat.getUTCHours()).padStart(2, "0");
  const mm = String(wat.getUTCMinutes()).padStart(2, "0");
  return `Today ${hh}:${mm} WAT`;
}

function CopilotContent() {
  const searchParams = useSearchParams();
  const expandedParam = searchParams.get("expanded") === "1";
  const { data: summary, isLoading } = useIntelligenceSummary();
  const { data: portfolio } = usePortfolioSummary();
  const askMutation = useAskIntelligence();
  const [question, setQuestion] = useState("");
  const [promptSetIndex, setPromptSetIndex] = useState(0);
  const [showCounterparties, setShowCounterparties] = useState(false);
  const [showSignals, setShowSignals] = useState(false);
  const [isExpanded, setIsExpanded] = useState(expandedParam);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [inspectTxId, setInspectTxId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const activePrompts = PROMPT_SETS[promptSetIndex % PROMPT_SETS.length];

  useEffect(() => {
    if (expandedParam) {
      setIsExpanded(true);
    }
  }, [expandedParam]);

  useEffect(() => {
    if (turns.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [turns]);

  const submitQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 3 || askMutation.isPending) return;
    const turnId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const timestamp = formatCurrentTimeLabel();
    setQuestion("");
    setTurns((prev) => [...prev, { id: turnId, question: trimmed, timestamp }]);

    try {
      const answer = await askMutation.mutateAsync({ question: trimmed });
      setTurns((prev) =>
        prev.map((turn) => (turn.id === turnId ? { ...turn, result: answer } : turn)),
      );
    } catch {
      setTurns((prev) => prev.filter((turn) => turn.id !== turnId));
    }
  };

  const handleCopy = async (turnId: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(turnId);
    setTimeout(() => {
      setCopiedId((prev) => (prev === turnId ? null : prev));
    }, 1500);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitQuestion(question);
  };

  return (
    <div className="space-y-8 print:space-y-4">
      {summary ? (
        <div className="hidden print:block border-b border-outline-variant pb-4">
          <h1 className="text-xl font-bold text-on-surface">
            Ark Treasury — Financial Intelligence Report
          </h1>
          <p className="text-xs font-mono text-on-surface-variant mt-1">
            Generated {summary.generatedAtWat}
          </p>
        </div>
      ) : null}

      {!isExpanded && isLoading ? (
        <PortalLoadingState variant="centered" label="Preparing financial intelligence..." />
      ) : !isExpanded && summary ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              label="Verified portfolio liquidity"
              value={formatCurrency(summary.totalEstimatedBalance)}
              subtext={`Generated ${summary.generatedAtWat}`}
            />
            <MetricCard
              label="Net cash flow (verified)"
              value={formatCurrency(summary.netCashFlow)}
              subtext={
                <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="whitespace-nowrap">+{formatCurrency(summary.totalInflows)}</span>
                  <span aria-hidden="true">/</span>
                  <span className="whitespace-nowrap">
                    -{formatCurrency(summary.totalOutflows)}
                  </span>
                </span>
              }
              tone={summary.netCashFlow >= 0 ? "success" : "error"}
            />
            <MetricCard
              label="Risk & quarantine status"
              value={`${summary.openAlertsCount} open alerts`}
              subtext={`${summary.openExceptionsCount} quarantined emails excluded`}
            />
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-[16px] overflow-hidden">
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
              <p className="text-sm text-on-surface leading-relaxed">{summary.narrativeSummary}</p>
              <button
                type="button"
                onClick={() => window.print()}
                title="Export PDF report"
                aria-label="Export PDF report"
                className="print:hidden self-start h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface transition-colors cursor-pointer shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            </div>

            <div className="border-t border-outline-variant">
              <button
                type="button"
                aria-expanded={showCounterparties}
                onClick={() => setShowCounterparties((prev) => !prev)}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left bg-surface-container-low/50 hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                <div>
                  <h2 className="text-sm font-semibold text-on-surface">
                    Top inflow &amp; outflow counterparties
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {summary.topInflowCounterparties.length} inflow ·{" "}
                    {summary.topOutflowCounterparties.length} outflow counterparties
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-on-surface-variant transition-transform duration-150 shrink-0 ${
                    showCounterparties ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`border-t border-outline-variant p-5 grid-cols-1 lg:grid-cols-2 gap-6 ${
                  showCounterparties ? "grid" : "hidden print:grid"
                }`}
              >
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Top inflow counterparties
                  </h3>
                  <div className="divide-y divide-outline-variant text-xs">
                    {summary.topInflowCounterparties.map((cp) => (
                      <div
                        key={cp.counterparty}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <span className="font-medium text-on-surface">
                          {cp.counterparty} ({cp.transactionCount})
                        </span>
                        <span className="font-bold tabular-nums text-success">
                          + {formatCurrency(cp.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Top outflow counterparties
                  </h3>
                  <div className="divide-y divide-outline-variant text-xs">
                    {summary.topOutflowCounterparties.map((cp) => (
                      <div
                        key={cp.counterparty}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <span className="font-medium text-on-surface">
                          {cp.counterparty} ({cp.transactionCount})
                        </span>
                        <span className="font-bold tabular-nums text-error">
                          - {formatCurrency(cp.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {portfolio ? (
              <div className="border-t border-outline-variant">
                <button
                  type="button"
                  aria-expanded={showSignals}
                  onClick={() => setShowSignals((prev) => !prev)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left bg-surface-container-low/50 hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <div>
                    <h2 className="text-sm font-semibold text-on-surface">
                      Cash flow forecast, adaptive anomalies &amp; loan monitoring
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {portfolio.adaptiveAnomalies.length} statistical anomalies ·{" "}
                      {portfolio.loanRepayments.repaymentCount} loan entries
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-on-surface-variant transition-transform duration-150 shrink-0 ${
                      showSignals ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`border-t border-outline-variant p-5 grid-cols-1 lg:grid-cols-3 gap-6 ${
                    showSignals ? "grid" : "hidden print:grid"
                  }`}
                >
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                      Rolling Cash Flow Forecast
                    </h3>
                    <div className="rounded-lg border border-outline-variant bg-surface-container-low/40 p-3.5 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-on-surface-variant">Avg daily net</span>
                        <span className="font-bold tabular-nums text-on-surface">
                          {formatCurrency(portfolio.cashFlowForecast.avgDailyNet)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-on-surface-variant">Projected 7-day net</span>
                        <span
                          className={`font-bold tabular-nums ${
                            portfolio.cashFlowForecast.projected7DayNet >= 0
                              ? "text-success"
                              : "text-error"
                          }`}
                        >
                          {formatCurrency(portfolio.cashFlowForecast.projected7DayNet)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-on-surface-variant">Projected 30-day net</span>
                        <span
                          className={`font-bold tabular-nums ${
                            portfolio.cashFlowForecast.projected30DayNet >= 0
                              ? "text-success"
                              : "text-error"
                          }`}
                        >
                          {formatCurrency(portfolio.cashFlowForecast.projected30DayNet)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-outline-variant flex justify-between gap-2">
                        <span className="text-on-surface-variant">30-day est. balance</span>
                        <span className="font-bold tabular-nums text-on-surface">
                          {formatCurrency(portfolio.cashFlowForecast.projected30DayBalance)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                      Adaptive Debit Anomalies (&gt;2σ)
                    </h3>
                    {portfolio.adaptiveAnomalies.length === 0 ? (
                      <p className="text-xs text-on-surface-variant">
                        No statistical debit spikes detected above 2σ baseline.
                      </p>
                    ) : (
                      <div className="divide-y divide-outline-variant text-xs">
                        {portfolio.adaptiveAnomalies.slice(0, 5).map((anomaly) => (
                          <div
                            key={anomaly.transactionId}
                            className="py-2 flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => setInspectTxId(anomaly.transactionId)}
                              className="font-mono font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer text-left"
                            >
                              {anomaly.reference} ({anomaly.ratio}x avg)
                            </button>
                            <span className="font-bold tabular-nums text-error">
                              {formatCurrency(anomaly.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                      Loan Repayment Monitoring
                    </h3>
                    {portfolio.loanRepayments.repaymentCount === 0 ? (
                      <p className="text-xs text-on-surface-variant">
                        No loan or facility repayment entries detected in verified transactions.
                      </p>
                    ) : (
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="text-on-surface-variant">Total repaid</span>
                          <span className="font-bold tabular-nums text-on-surface">
                            {formatCurrency(portfolio.loanRepayments.totalRepaid)}
                          </span>
                        </div>
                        <div className="divide-y divide-outline-variant">
                          {portfolio.loanRepayments.items.slice(0, 4).map((loan) => (
                            <div
                              key={loan.transactionId}
                              className="py-2 flex items-center justify-between gap-2"
                            >
                              <button
                                type="button"
                                onClick={() => setInspectTxId(loan.transactionId)}
                                className="font-mono font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer text-left truncate"
                              >
                                {loan.reference} · {loan.counterparty}
                              </button>
                              <span className="font-bold tabular-nums text-on-surface shrink-0">
                                {formatCurrency(loan.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {/* Lumi Chat Workspace */}
      <section
        className={`bg-surface-container-lowest border border-outline-variant rounded-[16px] p-5 sm:p-8 flex flex-col gap-6 print:hidden ${
          isExpanded ? "min-h-[calc(100vh-9rem)]" : ""
        }`}
      >
        <div className="w-full flex items-center justify-between gap-2">
          {turns.length > 0 ? (
            <span className="text-[11px] font-mono font-medium text-on-surface-variant">
              {turns[0]?.timestamp}
            </span>
          ) : (
            <span className="text-xs font-bold text-primary">Lumi Chat</span>
          )}
          <div className="flex items-center gap-3">
            {turns.length > 0 ? (
              <button
                type="button"
                onClick={() => setTurns([])}
                disabled={askMutation.isPending}
                className="text-xs font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer disabled:opacity-50"
              >
                New chat
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              title={isExpanded ? "Minimize chat" : "Maximize chat"}
              aria-label={isExpanded ? "Minimize chat" : "Maximize chat"}
              className="h-8 w-8 inline-flex items-center justify-center rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div
          className={`mx-auto w-full flex flex-col gap-6 ${
            isExpanded ? "max-w-4xl flex-1 justify-between" : "max-w-2xl"
          }`}
        >
          {turns.length === 0 ? (
            <>
              <div className="text-center space-y-2.5 pt-2">
                <div className="flex justify-center">
                  <LumiMascot size="lg" />
                </div>
                <h2 className="text-xl font-semibold text-on-surface">
                  What do you want to know about your treasury?
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Ask about cash flow, liquidity breaches, counterparties, or verified alerts.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-xs font-semibold text-on-surface-variant">
                    For your treasury
                  </span>
                  <button
                    type="button"
                    onClick={() => setPromptSetIndex((prev) => prev + 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>More ideas</span>
                  </button>
                </div>

                <div className="rounded-[14px] border border-outline-variant bg-surface-container-lowest divide-y divide-outline-variant overflow-hidden">
                  {activePrompts.map((item, idx) => (
                    <button
                      key={item.prompt}
                      type="button"
                      disabled={askMutation.isPending}
                      onClick={() => submitQuestion(item.prompt)}
                      className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:opacity-50 ${
                        idx === 0
                          ? "bg-secondary-container/30 hover:bg-secondary-container/50"
                          : "hover:bg-surface-container-low"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? "bg-primary text-on-primary"
                              : "bg-secondary-container/60 text-primary"
                          }`}
                        >
                          <PromptIcon type={item.icon} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-on-surface truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-on-surface-variant truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div
              className={`space-y-5 overflow-y-auto no-scrollbar pr-1 ${
                isExpanded ? "flex-1 max-h-[calc(100vh-19rem)]" : "max-h-[520px]"
              }`}
            >
              {turns.map((turn) => (
                <div key={turn.id} className="space-y-3">
                  {/* User bubble (right) */}
                  <div className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-xs bg-primary text-on-primary px-4 py-2.5 text-sm leading-relaxed">
                      {turn.question}
                    </div>
                  </div>

                  {/* Lumi reply (left) */}
                  <div className="flex items-end gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center shrink-0">
                      <LumiMascot size="md" variant={!turn.result ? "thinking" : "idle"} />
                    </div>

                    {!turn.result ? (
                      <div className="space-y-1.5 max-w-[85%]">
                        <p className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant px-1">
                          <Loader2 className="w-3 h-3 animate-spin motion-reduce:animate-none" />
                          <span>Checking verified treasury records...</span>
                        </p>
                        <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-xs bg-surface-container-low px-4 py-3 text-on-surface-variant">
                          <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant/60" />
                          <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant/60" />
                          <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant/60" />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 max-w-[85%]">
                        <p className="inline-flex items-center gap-1 text-xs text-on-surface-variant px-1">
                          <Check className="w-3.5 h-3.5 text-success" />
                          <span>Checked verified ledger records ({turn.result.sourceMode})</span>
                        </p>

                        <div className="rounded-2xl rounded-bl-xs bg-surface-container-low px-4 py-3 space-y-3 text-sm text-on-surface leading-relaxed">
                          <p className="whitespace-pre-wrap">{turn.result.answer}</p>

                          {turn.result.citations.length > 0 ? (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {turn.result.citations.map((c) => (
                                <button
                                  key={c.transactionId}
                                  type="button"
                                  onClick={() => setInspectTxId(c.transactionId)}
                                  className="px-3 py-1 rounded-full bg-surface-container-lowest border border-primary/30 hover:border-primary hover:bg-secondary-container/40 text-xs font-medium text-primary transition-colors cursor-pointer"
                                >
                                  {c.reference} · {c.amount}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-3 px-1 text-on-surface-variant">
                          <button
                            type="button"
                            onClick={() => handleCopy(turn.id, turn.result?.answer ?? "")}
                            title="Copy answer"
                            aria-label="Copy answer"
                            className="inline-flex items-center gap-1 text-xs hover:text-on-surface transition-colors cursor-pointer"
                          >
                            {copiedId === turn.id ? (
                              <Check className="w-3.5 h-3.5 text-success" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={askMutation.isPending}
                            onClick={() => submitQuestion(turn.question)}
                            title="Ask again"
                            aria-label="Ask again"
                            className="inline-flex items-center gap-1 text-xs hover:text-on-surface transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}

          {/* Pill Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="rounded-full border border-outline-variant bg-surface-container-lowest pl-5 pr-2 py-1.5 flex items-center gap-2 shadow-card focus-within:border-primary transition-colors"
          >
            <label htmlFor="copilot-input" className="sr-only">
              Ask Lumi
            </label>
            <input
              id="copilot-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask Lumi..."
              className="flex-1 min-w-0 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
            <button
              type="submit"
              disabled={askMutation.isPending || question.trim().length < 3}
              className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              {askMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{askMutation.isPending ? "Analyzing..." : "Ask"}</span>
            </button>
          </form>
        </div>
      </section>

      <SourceEmailDrawer transactionId={inspectTxId} onClose={() => setInspectTxId(null)} />
    </div>
  );
}

export default function CopilotPage() {
  return (
    <Suspense fallback={<PortalLoadingState variant="centered" label="Loading Lumi..." />}>
      <CopilotContent />
    </Suspense>
  );
}
