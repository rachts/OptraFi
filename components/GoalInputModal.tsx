"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DashboardGoal } from "./GoalPlannerCard";

interface GoalInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: DashboardGoal) => void;
  initialGoal: DashboardGoal | null;
}

export function GoalInputModal({ isOpen, onClose, onSave, initialGoal }: GoalInputModalProps) {
  const [name, setName] = useState(initialGoal?.name || "");
  const [targetAmount, setTargetAmount] = useState(initialGoal?.targetAmount?.toString() || "");
  const [months, setMonths] = useState(initialGoal?.months?.toString() || "6");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount || !months) return;

    onSave({
      name,
      targetAmount: Number(targetAmount),
      months: Number(months)
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-zinc-900 border border-zinc-800 text-white rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">Set Purchase Goal</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Define what you're saving for, and we'll math it out.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Goal Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. MacBook Pro"
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Target Amount (₹)</label>
            <input
              type="number"
              required
              min={1}
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="e.g. 150000"
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Timeline (Months)</label>
            <input
              type="number"
              required
              min={1}
              max={120}
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              placeholder="e.g. 6"
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-white hover:bg-zinc-200 text-black font-semibold rounded-xl px-4 py-3.5 mt-6 transition-colors flex items-center justify-center"
          >
            Save Goal Tracker
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
