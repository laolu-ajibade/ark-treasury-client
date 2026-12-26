"use client";

import { MetricCard } from "@/components/shared/metric-card";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { SourceEmailDrawer } from "@/components/shared/source-email-drawer";
import { useAskIntelligence, useIntelligenceSummary } from "@/hooks/useTreasury";
import type { IntelligenceAnswer } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { Send, Sparkles } from "lucide-react";
import { type FormEvent, useState } from "react";

const SAMPLE_PROMPTS = [
  "Why did Alpha Commodities drop below its liquidity floor?",
  "What are the largest outgoing transfers for Horizon Trading?",
  "Summarize verified inflows and top counterparties across both accounts.",
] as const;

export default function CopilotPage() {
  const { data: summary, isLoading } = useIntelligenceSummary();
  const askMutation = useAskIntelligence();
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<IntelligenceAnswer[]>([]);
  const [inspectTxId, setInspectTxId] = useState<string | null>(null);

  const submitQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 3) return;
    const answer = await askMutation.mutateAsync({ question: trimmed });
    setHistory((prev) => [answer, ...prev]);
    setQuestion("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitQuestion(question);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-on-surface">
          AI financial intelligence copilot
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Grounded cash-flow briefings, counterparty insights, and Q&amp;A citing verified ledger
          records only.
        </p>
      </div>

      {isLoading ? (
        <PortalLoadingState variant="centered" label="Preparing financial intelligence..." />
      ) : summary ? (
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
              subtext={`+${formatCurrency(summary.totalInflows)} / -${formatCurrency(summary.totalOutflows)}`}
              tone={summary.netCashFlow >= 0 ? "success" : "error"}
            />
            <MetricCard
              label="Risk & quarantine status"
              value={`${summary.openAlertsCount} open alerts`}
              subtext={`${summary.openExceptionsCount} quarantined emails excluded`}
            />
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-5 text-sm text-on-surface leading-relaxed">
            {summary.narrativeSummary}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-on-surface">Top inflow counterparties</h2>
              <div className="divide-y divide-outline-variant text-xs">
                {summary.topInflowCounterparties.map((cp) => (
                  <div key={cp.counterparty} className="py-2.5 flex items-center justify-between">
                    <span className="font-medium text-on-surface">
                      {cp.counterparty} ({cp.transactionCount})
                    </span>
                    <span className="font-bold tabular-nums text-success">
                      +{formatCurrency(cp.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-on-surface">Top outflow counterparties</h2>
              <div className="divide-y divide-outline-variant text-xs">
                {summary.topOutflowCounterparties.map((cp) => (
                  <div key={cp.counterparty} className="py-2.5 flex items-center justify-between">
                    <span className="font-medium text-on-surface">
                      {cp.counterparty} ({cp.transactionCount})
                    </span>
                    <span className="font-bold tabular-nums text-error">
                      -{formatCurrency(cp.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}

      {/* Q&A Interface */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h2 className="text-base font-semibold text-on-surface">Ask about verified records</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => submitQuestion(prompt)}
              className="px-3 py-1.5 rounded-[10px] bg-surface-container-low hover:bg-surface-container-high border border-outline-variant text-xs font-medium text-on-surface cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-3">
          <label htmlFor="copilot-input" className="sr-only">
            Ask a treasury question
          </label>
          <input
            id="copilot-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about inflows, liquidity breaches, or specific references..."
            className="flex-1 min-h-11 px-4 py-2.5 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
          />
          <button
            type="submit"
            disabled={askMutation.isPending || question.trim().length < 3}
            className="min-h-11 inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{askMutation.isPending ? "Analyzing..." : "Ask"}</span>
          </button>
        </form>

        <div className="space-y-4">
          {history.map((item, idx) => (
            <div
              key={`${item.question}-${idx}`}
              className="bg-surface-container-low border border-outline-variant rounded-[12px] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-primary">{item.question}</p>
                <span className="text-[11px] font-mono text-on-surface-variant">
                  {item.sourceMode}
                </span>
              </div>
              <p className="text-sm text-on-surface whitespace-pre-wrap leading-relaxed">
                {item.answer}
              </p>
              {item.citations.length > 0 ? (
                <div className="pt-2 border-t border-outline-variant space-y-1.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant">
                    Verified citations (click to inspect raw email):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.citations.map((c) => (
                      <button
                        key={c.transactionId}
                        type="button"
                        onClick={() => setInspectTxId(c.transactionId)}
                        className="px-2.5 py-1 rounded-[8px] bg-surface-container-lowest border border-outline-variant hover:border-primary text-xs font-mono text-on-surface cursor-pointer"
                      >
                        {c.reference} · {c.amount} · {c.timestampWat}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <SourceEmailDrawer transactionId={inspectTxId} onClose={() => setInspectTxId(null)} />
    </div>
  );
}
