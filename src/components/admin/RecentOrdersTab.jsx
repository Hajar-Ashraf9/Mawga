import { FiClock } from "react-icons/fi";
import {
  adminCard,
  adminIconChipPeach,
  adminOrderNumberPill,
  adminStatusPill,
  adminTableHead,
  adminTableWrap,
} from "./adminStyles";

export default function RecentOrdersTab({ orders, loading, copy, formatPrice }) {
  return (
    <section className={`${adminCard} p-5 sm:p-8`}>
      <div className="flex items-center gap-3">
        <span className={adminIconChipPeach}>
          <FiClock aria-hidden="true" />
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
          {copy.recentOrdersTitle}
        </h1>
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
        <div className={`mt-6 ${adminTableWrap}`}>
          <div className={`hidden grid-cols-[110px_minmax(0,1fr)_140px_110px_auto] gap-4 border-b border-[#E8D8C3] px-4 py-3 dark:border-[#123B38] md:grid ${adminTableHead}`}>
            <span>{copy.orderNumber}</span>
            <span>{copy.customer}</span>
            <span>{copy.orderDateHeader}</span>
            <span className="text-end">{copy.orderTotal}</span>
            <span className="text-end">{copy.orderStatus}</span>
          </div>
          <ul className="divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
            {orders.map((order) => (
              <li
                key={order.id}
                className="grid grid-cols-2 items-center gap-2 px-4 py-3.5 md:grid-cols-[110px_minmax(0,1fr)_140px_110px_auto] md:gap-4"
              >
                <span dir="ltr" className={adminOrderNumberPill}>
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
                  {order.breakdown?.hasBreakdown && (
                    <span className="block text-xs font-normal text-[#5C7A76] dark:text-[#B9D2CC]">
                      {copy.subtotal} {formatPrice(order.breakdown.subtotal)} + {copy.deliveryFee}{" "}
                      {formatPrice(order.breakdown.deliveryFee)}
                    </span>
                  )}
                </span>
                <span
                  className={`col-span-2 justify-self-start md:col-span-1 md:justify-self-end ${adminStatusPill(order.status)}`}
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
