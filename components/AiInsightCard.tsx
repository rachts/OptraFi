export function AiInsightCard({ text }: { text?: string }) {
  const fallbackText = "You spent 25% more on food this week. Reduce by ₹1500 to save ₹6000/month.";

  return (
    <div className="bg-purple-900/20 border border-purple-500/50 p-4 rounded-xl w-full">
      <p className="text-purple-300 font-medium tracking-tight">
        ✨ AI Insight
      </p>
      <p className="text-white text-sm mt-2 leading-relaxed">
        {text || fallbackText}
      </p>
    </div>
  );
}
