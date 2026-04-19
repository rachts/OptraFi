"use client";

import { useState } from "react";
import { Sparkles, Loader2, AlertTriangle, Lightbulb, TrendingUp } from "lucide-react";

interface InsightData {
  investments: { name: string; reason: string; risk: string }[];
  saving_tip: string;
  warning: string;
}

interface AiInsightCardProps {
  text?: string;
}

export function AiInsightCard({ text }: AiInsightCardProps) {
  const [insight, setInsight] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/insights", { method: "POST" });
      const data = await res.json();
      if (data.result) {
        setInsight(data.result);
        setFetched(true);
      }
    } catch (error) {
      console.error("Failed to fetch insights", error);
    } finally {
      setLoading(false);
    }
  };

  // Simple fallback card before fetching
  if (!fetched) {
    return (
      <div className="bg-purple-900/20 border border-purple-500/50 p-4 rounded-xl w-full">
        <div className="flex items-center justify-between">
          <p className="text-purple-300 font-medium tracking-tight flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> AI Insight
          </p>
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            {loading ? "Thinking..." : "Generate"}
          </button>
        </div>
        <p className="text-white text-sm mt-2 leading-relaxed">
          {text || "Tap Generate to get personalized AI-powered financial guidance."}
        </p>
      </div>
    );
  }

  // Rich structured card after OpenAI response
  return (
    <div className="bg-purple-900/20 border border-purple-500/50 p-4 rounded-xl w-full space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-purple-300 font-medium tracking-tight flex items-center gap-2">
          <Sparkles className="h-4 w-4" /> AI Insight
        </p>
        <button
          onClick={fetchInsights}
          disabled={loading}
          className="text-xs text-zinc-500 hover:text-purple-300 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Refresh"}
        </button>
      </div>

      {/* Investments */}
      {insight?.investments && insight.investments.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-zinc-400 uppercase tracking-wider font-semibold flex items-center gap-1.5">
            <TrendingUp className="h-3 w-3" /> Suggested Investments
          </p>
          {insight.investments.map((inv, i) => (
            <div key={i} className="bg-black/40 border border-zinc-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <p className="text-white text-sm font-medium">{inv.name}</p>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  inv.risk === "low" ? "bg-green-500/20 text-green-400" :
                  inv.risk === "medium" ? "bg-yellow-500/20 text-yellow-400" :
                  "bg-red-500/20 text-red-400"
                }`}>
                  {inv.risk}
                </span>
              </div>
              <p className="text-zinc-400 text-xs mt-1">{inv.reason}</p>
            </div>
          ))}
        </div>
      )}

      {/* Saving Tip */}
      {insight?.saving_tip && (
        <div className="flex items-start gap-2 bg-black/30 p-3 rounded-lg border border-zinc-800/30">
          <Lightbulb className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
          <p className="text-sm text-zinc-300">{insight.saving_tip}</p>
        </div>
      )}

      {/* Warning */}
      {insight?.warning && insight.warning.length > 0 && (
        <div className="flex items-start gap-2 bg-red-900/10 p-3 rounded-lg border border-red-500/20">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{insight.warning}</p>
        </div>
      )}
    </div>
  );
}
