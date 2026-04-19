export interface Allocation {
  category: string;
  percentage: number;
  amount: number;
  color: string;
}

export function calculateInvestableAmount(transactions: any[]) {
  const currentMonthTransactions = transactions; // Simplification: assuming all fetched are current.
  let income = 0;
  let expenses = 0;

  currentMonthTransactions.forEach((tx) => {
    if (tx.type === "income") income += tx.amount;
    if (tx.type === "expense") expenses += tx.amount;
  });

  return Math.max(0, income - expenses);
}

export function generateAllocations(amount: number): Allocation[] {
  if (amount === 0) return [];

  // Low amount: Emphasize Emergency Fund
  if (amount < 15000) {
    return [
      { category: "Emergency Fund", percentage: 70, amount: amount * 0.7, color: "bg-green-500" },
      { category: "Liquid Savings", percentage: 30, amount: amount * 0.3, color: "bg-blue-500" },
    ];
  }

  // Medium amount: Introduce Mutual Funds & Gold
  if (amount >= 15000 && amount < 50000) {
    return [
      { category: "Emergency Fund", percentage: 30, amount: amount * 0.3, color: "bg-green-500" },
      { category: "Mutual Funds", percentage: 50, amount: amount * 0.5, color: "bg-purple-500" },
      { category: "Digital Gold", percentage: 20, amount: amount * 0.2, color: "bg-yellow-500" },
    ];
  }

  // High amount: Aggressive Stocks + Index Funds
  return [
    { category: "Index Funds", percentage: 40, amount: amount * 0.4, color: "bg-purple-500" },
    { category: "Direct Stocks", percentage: 30, amount: amount * 0.3, color: "bg-blue-500" },
    { category: "Fixed Deposits", percentage: 20, amount: amount * 0.2, color: "bg-green-500" },
    { category: "Gold/Silver", percentage: 10, amount: amount * 0.1, color: "bg-yellow-500" },
  ];
}
