export function BalanceHero({ balance, change }: { balance: string; change: string }) {
  return (
    <div className="bg-zinc-900 rounded-2xl p-6 shadow-xl w-full border border-zinc-800/50">
      <p className="text-sm text-gray-400 font-medium">Total Balance</p>
      <h1 className="text-4xl font-bold text-white mt-1 tracking-tight">{balance}</h1>
      <p className="text-green-400 text-sm mt-3 font-medium flex items-center">
        {change}
      </p>
    </div>
  );
}
