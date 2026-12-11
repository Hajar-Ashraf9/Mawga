import { FiClock } from "react-icons/fi";

export default function RecentOrdersTab({ orders, loading, copy, formatPrice }) {
  return (
    <section className="rounded-2xl border border-[#C9DAEE] bg-white p-5 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6BC7F8] text-xl text-[#000438] shadow-sm">
          <FiClock aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.recentOrdersTitle}
        </h2>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersLoading}
        </p>
      ) : orders.length === 0 ? (
        <p className="mt-6 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersEmpty}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#C9DAEE] dark:border-[#1C2B55]">
          <div className="hidden grid-cols-[110px_minmax(0,1fr)_140px_110px_auto] gap-4 border-b border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6] md:grid">
            <span>{copy.orderNumber}</span>
            <span>{copy.customer}</span>
            <span>{copy.orderDateHeader}</span>
            <span className="text-end">{copy.orderTotal}</span>
            <span className="text-end">{copy.orderStatus}</span>
          </div>
          <ul className="divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
            {orders.map((order) => (
              <li
                key={order.id}
                className="grid grid-cols-2 items-center gap-2 bg-[#F7FAFF]/50 px-4 py-3.5 dark:bg-[#050B24]/40 md:grid-cols-[110px_minmax(0,1fr)_140px_110px_auto] md:gap-4"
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
                <span className="text-xs text-[#4A5F85] dark:text-[#A5B5D6]">
                  {order.formattedDate}
                </span>
                <span className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF] md:text-end">
                  {formatPrice(order.total)}
                </span>
                <span
                  className={`col-span-2 justify-self-start rounded-full px-3 py-1 text-xs font-bold md:col-span-1 md:justify-self-end ${
                    order.status === "delivered"
                      ? "bg-[#6BC7F8]/25 text-[#1F6FB5] dark:bg-[#6BC7F8]/20 dark:text-[#6BC7F8]"
                      : order.status === "cancelled"
                        ? "bg-[#E3EEFA] text-[#4A5F85] dark:bg-[#0C1636] dark:text-[#A5B5D6]"
                        : "bg-[#E3EEFA] text-[#000438] dark:bg-[#0C1636] dark:text-[#EAF2FF]"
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
