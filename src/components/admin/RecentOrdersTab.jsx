import { FiClock } from "react-icons/fi";

export default function RecentOrdersTab({ orders, loading, copy, formatPrice }) {
  return (
    <section className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-5 shadow-sm transition-colors dark:border-[#1C4F4B] dark:bg-[#0B3533] sm:p-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF8A65] text-xl text-[#073B3A] shadow-sm">
          <FiClock aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
          {copy.recentOrdersTitle}
        </h2>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.ordersLoading}
        </p>
      ) : orders.length === 0 ? (
        <p className="mt-6 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.ordersEmpty}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#E8D8C3] dark:border-[#1C4F4B]">
          <div className="hidden grid-cols-[110px_minmax(0,1fr)_140px_110px_auto] gap-4 border-b border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-xs font-bold text-[#5C7A76] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#B9D2CC] md:grid">
            <span>{copy.orderNumber}</span>
            <span>{copy.customer}</span>
            <span>{copy.orderDateHeader}</span>
            <span className="text-end">{copy.orderTotal}</span>
            <span className="text-end">{copy.orderStatus}</span>
          </div>
          <ul className="divide-y divide-[#E8D8C3] dark:divide-[#1C4F4B]">
            {orders.map((order) => (
              <li
                key={order.id}
                className="grid grid-cols-2 items-center gap-2 bg-[#FFF8EE]/50 px-4 py-3.5 dark:bg-[#062625]/40 md:grid-cols-[110px_minmax(0,1fr)_140px_110px_auto] md:gap-4"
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
                <span className="text-xs text-[#5C7A76] dark:text-[#B9D2CC]">
                  {order.formattedDate}
                </span>
                <span className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] md:text-end">
                  {formatPrice(order.total)}
                </span>
                <span
                  className={`col-span-2 justify-self-start rounded-full px-3 py-1 text-xs font-bold md:col-span-1 md:justify-self-end ${
                    order.status === "delivered"
                      ? "bg-[#FF8A65]/25 text-[#0F766E] dark:bg-[#FF8A65]/20 dark:text-[#2DD4BF]"
                      : order.status === "cancelled"
                        ? "bg-[#FFF1E0] text-[#5C7A76] dark:bg-[#0B3533] dark:text-[#B9D2CC]"
                        : "bg-[#FFF1E0] text-[#073B3A] dark:bg-[#0B3533] dark:text-[#FFF4E6]"
                  }`}
                >
                  {order.statusLabel}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
