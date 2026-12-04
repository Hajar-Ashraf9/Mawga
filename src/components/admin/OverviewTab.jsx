
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function OverviewTab({ stats, chartData, copy, formatPrice }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Sales Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <p className="text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">{copy.todaySales}</p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">{formatPrice(stats.today)}</p>
          <p className="mt-2 text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
            {stats.todayCount} {copy.deliveredOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <p className="text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">{copy.weekSales}</p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">{formatPrice(stats.week)}</p>
          <p className="mt-2 text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
            {stats.weekCount} {copy.deliveredOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <p className="text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">{copy.monthSales}</p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">{formatPrice(stats.month)}</p>
          <p className="mt-2 text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
            {stats.monthCount} {copy.deliveredOrders}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
        <h2 className="mb-6 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.salesChartTitle}
        </h2>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6BC7F8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6BC7F8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#C9DAEE" opacity={0.5} />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "#4A5F85", fontSize: 12 }} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "#4A5F85", fontSize: 12 }} 
                tickFormatter={(value) => (value >= 1000 ? `${value / 1000}k` : value)} 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: "#F7FAFF", border: "1px solid #C9DAEE", borderRadius: "12px", color: "#000438" }} 
                itemStyle={{ color: "#1F6FB5", fontWeight: "bold" }} 
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                name={copy.salesChartSeries}
                stroke="#1F6FB5" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorAmount)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
