import { Allocation } from "@/lib/finance";

interface InvestmentCardProps {
  investableAmount: number;
  allocations: Allocation[];
}

export function InvestmentCard({ investableAmount, allocations }: InvestmentCardProps) {
  if (investableAmount <= 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
        <p className="text-zinc-400 text-sm">Investable Surplus</p>
        <p className="text-xl font-bold text-white mt-1">₹0</p>
        <p className="text-xs text-zinc-500 mt-2">
          Your expenses currently match or exceed your income. Focus on reducing costs before investing.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-4">
      <div>
        <p className="text-zinc-400 text-sm font-medium">Investable Surplus</p>
        <p className="text-2xl font-bold text-white mt-1">₹{investableAmount.toLocaleString()}</p>
        <p className="text-xs text-purple-400 mt-0.5">AI Recommended Allocation</p>
      </div>

      <div className="space-y-3">
        {allocations.map((alloc) => (
          <div key={alloc.category}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-white">{alloc.category}</span>
              <span className="text-zinc-400">₹{alloc.amount.toLocaleString()}</span>
            </div>
            {/* Progress bar visual */}
            <div className="w-full bg-black h-2 rounded-full overflow-hidden border border-zinc-800">
              <div 
                className={`h-full ${alloc.color} opacity-80`} 
                style={{ width: `${alloc.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
