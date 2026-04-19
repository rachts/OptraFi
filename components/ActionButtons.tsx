import { Plus, Sparkles } from "lucide-react";

export function ActionButtons({ onAddClick }: { onAddClick?: () => void }) {
  return (
    <div className="flex justify-between gap-4">
      <button 
        onClick={onAddClick}
        className="flex-1 bg-white hover:bg-zinc-200 text-black px-4 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
      >
        <Plus className="h-5 w-5" />
        Add
      </button>
      <button className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors border border-zinc-700/50">
        <Sparkles className="h-4 w-4 text-purple-400" />
        Insights
      </button>
    </div>
  );
}
