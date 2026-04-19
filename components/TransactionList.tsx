export function TransactionList({ transactions }: { transactions: any[] }) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="w-full text-center py-6 border border-zinc-800/50 rounded-xl bg-zinc-900/50">
        <p className="text-zinc-500 text-sm">No transactions yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      <h3 className="text-white font-medium mb-1">Recent Activity</h3>
      {transactions.map((tx) => (
        <div key={tx._id} className="bg-zinc-900 p-4 rounded-xl flex items-center justify-between border border-zinc-800/30">
          <div>
            <p className="text-white font-medium">{tx.title}</p>
            <p className="text-gray-400 text-xs mt-0.5">
              {new Date(tx.date).toLocaleDateString()} • {tx.category}
            </p>
          </div>
          <p className={`font-semibold ${tx.type === "income" ? "text-green-400" : "text-white"}`}>
            {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}
