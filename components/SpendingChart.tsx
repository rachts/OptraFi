"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from "recharts";

const data = [
  { date: "M", amount: 120 },
  { date: "T", amount: 210 },
  { date: "W", amount: 180 },
  { date: "T", amount: 450 },
  { date: "F", amount: 320 },
  { date: "S", amount: 510 },
  { date: "S", amount: 390 },
];

export function SpendingChart() {
  return (
    <div className="w-full bg-zinc-900/50 rounded-2xl p-4 border border-zinc-800/50">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-white font-medium">Spending Trend</p>
        <p className="text-xs text-gray-400">This Week</p>
      </div>
      <div className="h-[120px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="chartOverlay" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d4d4d8" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#d4d4d8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#71717a', fontSize: 10 }}
              dy={10}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px', fontSize: '12px' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value) => [`₹${value}`, "Spent"]}
              labelStyle={{ display: 'none' }}
              cursor={false}
            />
            <Area 
              type="monotone" 
              dataKey="amount" 
              stroke="#e4e4e7" 
              strokeWidth={2}
              fill="url(#chartOverlay)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
