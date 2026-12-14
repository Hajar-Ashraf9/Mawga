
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
import { useSelector } from "react-redux";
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
  const mode = useSelector((state) => state.theme.mode);
  const isDark = mode === "dark";
  const chartStroke = isDark ? "#2DD4BF" : "#0F766E";
  const chartGrid = isDark ? "#123B38" : "#E8D8C3";
  const chartTick = isDark ? "#B9D2CC" : "#5C7A76";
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
      <div className="flex flex-col gap-1 rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/60 px-6 py-4 dark:border-[#123B38] dark:bg-[#072A28] sm:flex-row sm:items-center sm:justify-between">
        <p className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
          {copy.welcomeGreeting}
        </p>
        <p className="text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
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
              className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-6 text-center shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28] sm:p-7"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF8A65] text-xl text-[#073B3A] shadow-sm">
                <Icon aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                {card.label}
              </p>
              <p className="mt-2 font-heading text-3xl font-bold text-[#0F766E] dark:text-[#2DD4BF] sm:text-4xl">
                {formatPrice(card.amount)}
              </p>
              <p className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                <FiTrendingUp
                  aria-hidden="true"
                  className="text-sm text-[#0F766E] dark:text-[#2DD4BF]"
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
      <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-6 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28] sm:p-8">
        <h2 className="mb-6 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
          {copy.salesChartTitle}
        </h2>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF8A65" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#FF8A65" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGrid} opacity={0.5} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartTick, fontSize: 12 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartTick, fontSize: 12 }}
                tickFormatter={(value) => (value >= 1000 ? `${value / 1000}k` : value)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "#072A28" : "#FFF8EE",
                  border: isDark ? "1px solid #123B38" : "1px solid #E8D8C3",
                  borderRadius: "12px",
                  color: isDark ? "#FFF4E6" : "#073B3A",
                }}
                itemStyle={{ color: chartStroke, fontWeight: "bold" }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                name={copy.salesChartSeries}
                stroke={chartStroke}
                strokeWidth={3}
                dot={{ r: 3, fill: "#FF8A65", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: chartStroke, stroke: "#FF8A65", strokeWidth: 2 }}
                fillOpacity={1}
                fill="url(#colorAmount)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF8A65]" />
          <span>{copy.salesChartSeries}</span>
        </div>
      </div>

      {/* 2. Top-Selling Dishes (Delivered Orders Only) */}
      <section className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-6 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1E0] text-lg text-[#0F766E] dark:bg-[#041817] dark:text-[#2DD4BF]">
              <FiAward aria-hidden="true" />
            </span>
            <h2 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
              {copy.topDishesTitle}
            </h2>
          </div>
          {onGoToTopDishes && (
            <button
              type="button"
              onClick={onGoToTopDishes}
              className={`inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-2 text-xs font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] ${focusRing}`}
            >
              <span>{copy.viewAll}</span>
              <ArrowIcon aria-hidden="true" />
            </button>
          )}
        </div>

        {topDishes.length === 0 ? (
          <p className="mt-5 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
            {copy.topDishesEmpty}
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
            {topDishes.map((dish, index) => (
              <li
                key={dish.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF1E0] text-xs font-bold text-[#0F766E] dark:bg-[#041817] dark:text-[#2DD4BF]">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {dish.name}
                    </p>
                    <p className="text-xs font-semibold text-[#5C7A76] dark:text-[#B9D2CC]">
                      {dish.count} {copy.timesOrdered}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-heading text-base font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                  {formatPrice(dish.sales)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Recent Orders */}
      <section className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-6 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
            {copy.recentOrdersTitle}
          </h2>
          {onGoToRecentOrders && (
            <button
              type="button"
              onClick={onGoToRecentOrders}
              className={`inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-2 text-xs font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] ${focusRing}`}
            >
              <span>{copy.viewAll}</span>
              <ArrowIcon aria-hidden="true" />
            </button>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-5 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
            {copy.ordersEmpty}
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="grid grid-cols-2 items-center gap-2 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[120px_minmax(0,1fr)_120px_auto]"
              >
                <span
                  dir="ltr"
                  className="font-heading text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]"
                >
                  #{order.orderNumber}
                </span>
                <span className="truncate text-sm font-semibold text-[#073B3A] dark:text-[#FFF4E6]">
                  {order.customerName}
                </span>
                <span className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-end">
                  {formatPrice(order.total)}
                </span>
                <span
                  className={`justify-self-end rounded-full px-3 py-1 text-xs font-bold ${
                    order.status === "delivered"
                      ? "bg-[#FF8A65]/25 text-[#0F766E] dark:bg-[#FF8A65]/20 dark:text-[#2DD4BF]"
                      : order.status === "cancelled"
                        ? "bg-[#FFF1E0] text-[#5C7A76] dark:bg-[#041817] dark:text-[#B9D2CC]"
                        : "bg-[#FFF1E0] text-[#073B3A] dark:bg-[#041817] dark:text-[#FFF4E6]"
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
        <div className="flex items-center gap-3 rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] px-5 py-4 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28]">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E0] text-lg text-[#0F766E] dark:bg-[#041817] dark:text-[#2DD4BF]">
            <FiList aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
              {copy.totalMenuItems}
            </p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {extraStats.totalMenuItems}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] px-5 py-4 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28]">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E0] text-lg text-[#0F766E] dark:bg-[#041817] dark:text-[#2DD4BF]">
            <FiClipboard aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
              {copy.totalOrdersCount}
            </p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {extraStats.totalOrders}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] px-5 py-4 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28]">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E0] text-lg text-[#0F766E] dark:bg-[#041817] dark:text-[#2DD4BF]">
            <FiClock aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
              {copy.pendingOrdersCount}
            </p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {extraStats.pendingOrders}
            </p>
          </div>
        </div>
      </div>

      <HeroImageSettings copy={copy} focusRing={focusRing} />
    </div>
  );
}
