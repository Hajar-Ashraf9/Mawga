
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
import DishImage from "../DishImage";
import {
  adminCard,
  adminIconChipPeach,
  adminIconChipTeal,
  adminOrderNumberPill,
  adminStatusPill,
} from "./adminStyles";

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
  const dotRing = isDark ? "#072A28" : "#FFF8EE";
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

  const viewAllClass = `inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-2 text-xs font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] ${focusRing}`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Welcome Header */}
      <div className="flex flex-col gap-1 px-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
          {copy.welcomeGreeting}
        </p>
        <p className="text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
          {todayDate}
        </p>
      </div>

      {/* Sales Cards */}
      <div className="grid gap-5 sm:grid-cols-3">
        {salesCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={card.id} className={`${adminCard} p-5 sm:p-6`}>
              <span className={index === 1 ? adminIconChipTeal : adminIconChipPeach}>
                <Icon aria-hidden="true" />
              </span>
              <p className="mt-4 font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl">
                {formatPrice(card.amount)}
              </p>
              <p className="mt-1 text-sm font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                {card.label}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                <FiTrendingUp aria-hidden="true" className="text-sm text-[#F2704F] dark:text-[#FFAB91]" />
                <span>
                  {card.count} {copy.deliveredOrders}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* Chart */}
        <div className={`${adminCard} p-5 sm:p-7`}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
              {copy.salesChartTitle}
            </h2>
            <span className="rounded-full bg-[#FF8A65]/30 px-3.5 py-1 text-xs font-bold text-[#073B3A] dark:bg-[#FF8A65]/25 dark:text-[#FFF4E6]">
              {copy.lastSevenDays}
            </span>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF8A65" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#FF8A65" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} opacity={0.6} />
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
                  dot={{ r: 4, fill: chartStroke, stroke: dotRing, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#FF8A65", stroke: chartStroke, strokeWidth: 2 }}
                  fillOpacity={1}
                  fill="url(#colorAmount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-5">
          {/* Top-Selling Dishes (Delivered Orders Only) */}
          <section className={`${adminCard} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {copy.topDishesTitle}
              </h2>
              {onGoToTopDishes && (
                <button type="button" onClick={onGoToTopDishes} className={viewAllClass}>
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
              <ul className="mt-4 space-y-3">
                {topDishes.map((dish) => (
                  <li key={dish.id} className="flex items-center gap-3">
                    <DishImage
                      dish={{ id: dish.id, imageUrl: dish.imageUrl }}
                      alt={dish.name}
                      width={48}
                      height={48}
                      className="h-12 w-12 shrink-0 rounded-2xl border border-[#E8D8C3] object-cover dark:border-[#123B38]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-base font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                        {dish.name}
                      </p>
                      <p className="text-xs font-semibold text-[#5C7A76] dark:text-[#B9D2CC]">
                        {formatPrice(dish.sales)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#FF8A65] px-3 py-1 text-sm font-bold text-[#073B3A]">
                      {dish.count}
                      <span className="sr-only"> {copy.timesOrdered}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recent Orders */}
          <section className={`${adminCard} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {copy.recentOrdersTitle}
              </h2>
              {onGoToRecentOrders && (
                <button type="button" onClick={onGoToRecentOrders} className={viewAllClass}>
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
              <ul className="mt-4 divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
                {recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3 first:pt-0 last:pb-0"
                  >
                    <span dir="ltr" className={adminOrderNumberPill}>
                      #{order.orderNumber}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#073B3A] dark:text-[#FFF4E6]">
                      {order.customerName}
                    </span>
                    <span className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {formatPrice(order.total)}
                    </span>
                    <span className={adminStatusPill(order.status)}>{order.statusLabel}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Small Extra Stats Row */}
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          { id: "menu", label: copy.totalMenuItems, value: extraStats.totalMenuItems, icon: FiList },
          { id: "orders", label: copy.totalOrdersCount, value: extraStats.totalOrders, icon: FiClipboard },
          { id: "pending", label: copy.pendingOrdersCount, value: extraStats.pendingOrders, icon: FiClock },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.id} className={`${adminCard} flex items-center gap-3 px-5 py-4`}>
              <span className={stat.id === "orders" ? adminIconChipTeal : adminIconChipPeach}>
                <Icon aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                  {stat.label}
                </p>
                <p className="mt-0.5 font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <HeroImageSettings copy={copy} focusRing={focusRing} />
    </div>
  );
}
