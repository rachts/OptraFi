"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { BalanceHero } from "@/components/BalanceHero";
import { ActionButtons } from "@/components/ActionButtons";
import { SpendingChart } from "@/components/SpendingChart";
import { AiInsightCard } from "@/components/AiInsightCard";
import { TransactionList } from "@/components/TransactionList";
import { AddTransactionModal } from "@/components/AddTransactionModal";
import { InvestmentCard } from "@/components/InvestmentCard";
import { GoalPlannerCard, DashboardGoal } from "@/components/GoalPlannerCard";
import { GoalInputModal } from "@/components/GoalInputModal";
import { calculateInvestableAmount, generateAllocations } from "@/lib/finance";
import { toast } from "sonner";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  
  // Ephemeral State
  const [goal, setGoal] = useState<DashboardGoal | null>(null);

  const loadDashboardData = async () => {
    try {
      const userRes = await fetch("/api/auth/me");
      if (!userRes.ok) {
        if (userRes.status === 401) {
          router.push("/login");
          return;
        }
        throw new Error("Failed to authenticate");
      }
      const userData = await userRes.json();
      setUser(userData.user);

      const txRes = await fetch("/api/transactions");
      const txData = await txRes.json();
      setTransactions(txData.transactions || []);
      
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast("Logged out securely.");
      router.push("/login");
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-zinc-500 animate-pulse">Decrypting Vault...</p>
      </div>
    );
  }

  const balanceString = `₹${(user?.balance || 0).toLocaleString()}`;
  
  const recentExpense = transactions.find(t => t.type === 'expense');
  const aiText = recentExpense 
    ? `You recently spent ₹${recentExpense.amount} on ${recentExpense.category}. Reducing this could improve your bottom line.`
    : "No recent spending detected. Good job preserving your primary balance.";

  // Smart Planning Logic Math
  const investableAmount = calculateInvestableAmount(transactions);
  const allocations = generateAllocations(investableAmount);

  return (
    <div className="min-h-screen bg-black flex justify-center pb-20 pt-8 sm:pt-12">
      <div className="w-full max-w-[420px] px-5 flex flex-col space-y-6">
        
        {/* Header Block Minimal */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
            <span className="text-xs font-semibold tracking-wider text-zinc-400 capitalize">
              {user?.name}'s Vault
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="h-8 w-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-zinc-800 transition-colors"
          >
            <LogOut className="h-4 w-4 text-zinc-400 hover:text-white transition-colors" />
          </button>
        </div>

        {/* 1. Hero Card */}
        <BalanceHero balance={balanceString} change="+2.4% this month" />

        {/* 2. Action Buttons */}
        <ActionButtons onAddClick={() => setIsAddTxModalOpen(true)} />

        {/* 3. Charts */}
        <SpendingChart />

        {/* 4. AI Insight */}
        <AiInsightCard text={aiText} />

        {/* --- SMART PLANNING SECTION --- */}
        <div className="pt-4 border-t border-zinc-800/50 space-y-4">
          <h3 className="text-white font-medium mb-1 tracking-tight">Smart Planning</h3>
          <InvestmentCard investableAmount={investableAmount} allocations={allocations} />
          <GoalPlannerCard 
            goal={goal} 
            investableAmount={investableAmount} 
            onSetGoalClick={() => setIsGoalModalOpen(true)} 
          />
        </div>

        {/* 5. Transactions */}
        <div className="pt-2">
          <TransactionList transactions={transactions} />
        </div>
      </div>

      {/* Modals */}
      <AddTransactionModal 
        isOpen={isAddTxModalOpen}
        onClose={() => setIsAddTxModalOpen(false)}
        onSuccess={loadDashboardData}
      />
      <GoalInputModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={(newGoal) => setGoal(newGoal)}
        initialGoal={goal}
      />
    </div>
  );
}
