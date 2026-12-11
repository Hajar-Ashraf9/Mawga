
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  FiArrowLeft,
  FiArrowRight,
  FiAward,
  FiBarChart2,
  FiCalendar,
  FiClipboard,
  FiClock,
  FiDollarSign,
  FiList,
  FiTrendingUp,
} from "react-icons/fi";
import HeroImageSettings from "./HeroImageSettings";

export default function OverviewTab({
  stats,
  chartData,
  topDishes = [],
  recentOrders = [],
  extraStats = { totalMenuItems: 0, totalOrders: 0, pendingOrders: 0 },
  copy,
  lang,
  formatPrice,
  onGoToTopDishes,
  onGoToRecentOrders,
  focusRing = "",
}) {
  const ArrowIcon = lang === "ar" ? FiArrowLeft : FiArrowRight;
  const todayDate = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const salesCards = [
    {
      id: "today",
      label: copy.todaySales,
      amount: stats.today,
      count: stats.todayCount,
      icon: FiDollarSign,
    },
    {
      id: "week",
      label: copy.weekSales,
      amount: stats.week,
      count: stats.weekCount,
      icon: FiCalendar,
    },
    {
      id: "month",
      label: copy.monthSales,
      amount: stats.month,
      count: stats.monthCount,
      icon: FiBarChart2,
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* 1. Welcome Header */}
      <div className="flex flex-col gap-1 rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA]/60 px-6 py-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:flex-row sm:items-center sm:justify-between">
        <p className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
          {copy.welcomeGreeting}
        </p>
        <p className="text-sm font-semibold text-[#1F6FB5] dark:text-[#6BC7F8]">
          {todayDate}
        </p>
      </div>

      {/* Sales Cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        {salesCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="rounded-2xl border border-[#C9DAEE] bg-white p-6 text-center shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-7"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6BC7F8] text-xl text-[#000438] shadow-sm">
                <Icon aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                {card.label}
              </p>
              <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8] sm:text-4xl">
                {formatPrice(card.amount)}
              </p>
              <p className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                <FiTrendingUp
                  aria-hidden="true"
                  className="text-sm text-[#1F6FB5] dark:text-[#6BC7F8]"
                />
                <span>
                  {card.count} {copy.deliveredOrders}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
        <h2 className="mb-6 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
          {copy.salesChartTitle}
        </h2>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6BC7F8" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#6BC7F8" stopOpacity={0.02} />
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
                contentStyle={{
                  backgroundColor: "#F7FAFF",
                  border: "1px solid #C9DAEE",
                  borderRadius: "12px",
                  color: "#000438",
                }}
                itemStyle={{ color: "#1F6FB5", fontWeight: "bold" }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                name={copy.salesChartSeries}
                stroke="#1F6FB5"
                strokeWidth={3}
                dot={{ r: 3, fill: "#6BC7F8", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#1F6FB5", stroke: "#6BC7F8", strokeWidth: 2 }}
                fillOpacity={1}
                fill="url(#colorAmount)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-[#6BC7F8]" />
          <span>{copy.salesChartSeries}</span>
        </div>
      </div>

      {/* 2. Top-Selling Dishes (Delivered Orders Only) */}
      <section className="rounded-2xl border border-[#C9DAEE] bg-white p-6 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E3EEFA] text-lg text-[#1F6FB5] dark:bg-[#050B24] dark:text-[#6BC7F8]">
              <FiAward aria-hidden="true" />
            </span>
            <h2 className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
              {copy.topDishesTitle}
            </h2>
          </div>
          {onGoToTopDishes && (
            <button
              type="button"
              onClick={onGoToTopDishes}
              className={`inline-flex items-center gap-2 rounded-full border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-2 text-xs font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`}
            >
              <span>{copy.viewAll}</span>
              <ArrowIcon aria-hidden="true" />
            </button>
          )}
        </div>

        {topDishes.length === 0 ? (
          <p className="mt-5 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
            {copy.topDishesEmpty}
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
            {topDishes.map((dish, index) => (
              <li
                key={dish.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E3EEFA] text-xs font-bold text-[#1F6FB5] dark:bg-[#050B24] dark:text-[#6BC7F8]">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold text-[#000438] dark:text-[#EAF2FF]">
                      {dish.name}
                    </p>
                    <p className="text-xs font-semibold text-[#4A5F85] dark:text-[#A5B5D6]">
                      {dish.count} {copy.timesOrdered}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-heading text-base font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                  {formatPrice(dish.sales)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Recent Orders */}
      <section className="rounded-2xl border border-[#C9DAEE] bg-white p-6 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
            {copy.recentOrdersTitle}
          </h2>
          {onGoToRecentOrders && (
            <button
              type="button"
              onClick={onGoToRecentOrders}
              className={`inline-flex items-center gap-2 rounded-full border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-2 text-xs font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`}
            >
              <span>{copy.viewAll}</span>
              <ArrowIcon aria-hidden="true" />
            </button>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-5 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
            {copy.ordersEmpty}
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="grid grid-cols-2 items-center gap-2 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[120px_minmax(0,1fr)_120px_auto]"
              >
                <span
                  dir="ltr"
                  className="font-heading text-sm font-bold text-[#1F6FB5] dark:text-[#6BC7F8]"
                >
                  #{order.orderNumber}
                </span>
                <span className="truncate text-sm font-semibold text-[#000438] dark:text-[#EAF2FF]">
                  {order.customerName}
                </span>
                <span className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-end">
                  {formatPrice(order.total)}
                </span>
                <span
                  className={`justify-self-end rounded-full px-3 py-1 text-xs font-bold ${
                    order.status === "delivered"
                      ? "bg-[#6BC7F8]/25 text-[#1F6FB5] dark:bg-[#6BC7F8]/20 dark:text-[#6BC7F8]"
                      : order.status === "cancelled"
                        ? "bg-[#E3EEFA] text-[#4A5F85] dark:bg-[#050B24] dark:text-[#A5B5D6]"
                        : "bg-[#E3EEFA] text-[#000438] dark:bg-[#050B24] dark:text-[#EAF2FF]"
                  }`}
                >
                  {order.statusLabel}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Small Extra Stats Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-[#C9DAEE] bg-white px-5 py-4 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3EEFA] text-lg text-[#1F6FB5] dark:bg-[#050B24] dark:text-[#6BC7F8]">
            <FiList aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.totalMenuItems}
            </p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {extraStats.totalMenuItems}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#C9DAEE] bg-white px-5 py-4 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3EEFA] text-lg text-[#1F6FB5] dark:bg-[#050B24] dark:text-[#6BC7F8]">
            <FiClipboard aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.totalOrdersCount}
            </p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {extraStats.totalOrders}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#C9DAEE] bg-white px-5 py-4 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3EEFA] text-lg text-[#1F6FB5] dark:bg-[#050B24] dark:text-[#6BC7F8]">
            <FiClock aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.pendingOrdersCount}
            </p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {extraStats.pendingOrders}
            </p>
          </div>
        </div>
      </div>

      <HeroImageSettings copy={copy} focusRing={focusRing} />
    </div>
  );
}
