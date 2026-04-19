import { Target, AlertCircle, CheckCircle2 } from "lucide-react";

export interface DashboardGoal {
  name: string;
  targetAmount: number;
  months: number;
}

interface GoalPlannerCardProps {
  goal: DashboardGoal | null;
  investableAmount: number;
  onSetGoalClick: () => void;
}

export function GoalPlannerCard({ goal, investableAmount, onSetGoalClick }: GoalPlannerCardProps) {
  if (!goal) {
    return (
      <div 
        onClick={onSetGoalClick}
        className="bg-black border border-dashed border-zinc-700 hover:border-zinc-500 transition-colors p-6 rounded-xl flex flex-col items-center justify-center cursor-pointer text-center space-y-2"
      >
        <Target className="h-6 w-6 text-zinc-500" />
        <p className="text-sm font-medium text-white">Set a Purchase Goal</p>
        <p className="text-xs text-zinc-500">Plan for a laptop, vacation, or car.</p>
      </div>
    );
  }

  const requiredMonthly = Math.ceil(goal.targetAmount / goal.months);
  const delta = investableAmount - requiredMonthly;
  const isOnTrack = delta >= 0;

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl relative overflow-hidden">
      {/* Subtle background glow based on status */}
      <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full blur-3xl opacity-20 ${isOnTrack ? "bg-green-500" : "bg-red-500"}`} />
      
      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-zinc-400 text-sm font-medium">Goal: {goal.name}</p>
            <p className="text-lg font-bold text-white mt-0.5">₹{goal.targetAmount.toLocaleString()}</p>
          </div>
          <button 
            onClick={onSetGoalClick}
            className="text-xs text-zinc-500 hover:text-white transition-colors"
          >
            Edit
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="bg-black p-3 rounded-lg border border-zinc-800/50">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Required/Mo</p>
            <p className="text-white font-medium mt-1">₹{requiredMonthly.toLocaleString()}</p>
          </div>
          <div className="bg-black p-3 rounded-lg border border-zinc-800/50">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Actual/Mo</p>
            <p className="text-white font-medium mt-1">₹{investableAmount.toLocaleString()}</p>
          </div>
        </div>

        <div className={`p-3 rounded-lg border flex items-start gap-2 ${
          isOnTrack 
            ? "bg-green-900/10 border-green-500/20" 
            : "bg-red-900/10 border-red-500/20"
        }`}>
          {isOnTrack ? (
            <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
          )}
          <p className={`text-sm ${isOnTrack ? "text-green-400" : "text-red-400"}`}>
            {isOnTrack 
              ? `You have a surplus of ₹${delta.toLocaleString()} to reach this goal safely.`
              : `Shortfall of ₹${Math.abs(delta).toLocaleString()}. You need to boost savings to hit this in ${goal.months} months.`
            }
          </p>
        </div>
      </div>
    </div>
  );
}
