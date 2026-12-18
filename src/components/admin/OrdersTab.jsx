import { useState } from "react";
import { formatOrderNumber, getOrderBreakdown, normalizeOrderStatus } from "../../services/orderService";
import OrderBreakdown from "../OrderBreakdown";
import { adminCard, adminStatusPill } from "./adminStyles";

export default function OrdersTab({
  orders,
  ordersLoading,
  copy,
  statusLabels,
  formatPrice,
  formatDate,
  changeOrderStatus,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  paymentCopy,
  getPaymentProviderLabel,
  changePaymentStatus,
  focusRing,
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const statusFilters = [
    ["all", copy.filterAll],
    ["new", copy.statusNew],
    ["preparing", copy.statusPreparing],
    ["on_the_way", copy.statusOnTheWay],
    ["delivered", copy.statusDelivered],
    ["cancelled", copy.statusCancelled],
  ];
  const filteredOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((order) => statusFilter === "all" || order.status === statusFilter);

  return (
    <section className={`${adminCard} p-4 sm:p-6`}>
      <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
        {copy.ordersTitle}
      </h1>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={copy.filterByStatus}>
        {statusFilters.map(([status, label]) => (
          <button
            key={status}
            type="button"
            aria-pressed={statusFilter === status}
            onClick={() => setStatusFilter(status)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${focusRing} ${
              statusFilter === status
                ? "border-[#FF8A65] bg-[#FF8A65] text-[#073B3A]"
                : "border-[#E8D8C3] bg-[#FFF1E0] text-[#5C7A76] hover:border-[#0F766E] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#B9D2CC] dark:hover:border-[#2DD4BF]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {ordersLoading ? (
        <p role="status" className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.ordersLoading}
        </p>
      ) : orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.ordersEmpty}
        </p>
      ) : filteredOrders.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.noOrdersForFilter}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/60 p-4 dark:border-[#123B38] dark:bg-[#041817]/50 sm:p-5"
              >
                <div className="flex flex-col gap-3 border-b border-[#E8D8C3] pb-4 dark:border-[#123B38] sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                        {copy.orderNumber} #{formatOrderNumber(order)}
                      </p>
                      <span className={adminStatusPill(order.status)}>
                        {statusLabels[order.status] || copy.statusNew}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {copy.orderStatus}
                    <select
                      value={order.status}
                      onChange={(event) => changeOrderStatus(order.id, event.target.value)}
                      className={`mt-2 block min-w-44 rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-3 py-2 text-sm font-bold text-[#0F766E] outline-none dark:border-[#123B38] dark:bg-[#072A28] dark:text-[#2DD4BF] ${focusRing}`}
                    >
                      {Object.entries(statusLabels).map(([status, label]) => (
                        <option key={status} value={status}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.55fr)]">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.customer}: {order.customerName}
                    </h3>
                    <dl className="mt-3 space-y-2 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                      <div>
                        <dt className="inline font-bold">{copy.phone}: </dt>
                        <dd className="inline" dir="ltr">{order.phone}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">{copy.address}: </dt>
                        <dd className="inline">{order.address}</dd>
                      </div>
                      {order.notes && (
                        <div>
                          <dt className="inline font-bold">{copy.notes}: </dt>
                          <dd className="inline">{order.notes}</dd>
                        </div>
                      )}
                    </dl>
                    <div className="mt-4 rounded-xl border border-[#E8D8C3] p-3 dark:border-[#123B38]">
                      <p className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                        {copy.paymentTitle}
                      </p>
                      <dl className="mt-2 space-y-2 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                        <div>
                          <dt className="inline font-bold">{copy.paymentMethod}: </dt>
                          <dd className="inline">{getPaymentMethodLabel(order.paymentMethod)}</dd>
                        </div>
                        {order.paymentReference && (
                          <div>
                            <dt className="inline font-bold">{copy.paymentReference}: </dt>
                            <dd className="inline" dir="ltr">{order.paymentReference}</dd>
                          </div>
                        )}
                        {order.paymentMethod === "wallet" && (
                          <>
                            <div>
                              <dt className="inline font-bold">{paymentCopy.walletProviderLabel}: </dt>
                              <dd className="inline">{getPaymentProviderLabel(order.paymentProvider)}</dd>
                            </div>
                            <div>
                              <dt className="inline font-bold">{paymentCopy.walletMobileLabel}: </dt>
                              <dd className="inline" dir="ltr">{order.walletMobile}</dd>
                            </div>
                          </>
                        )}
                        <div>
                          <dt className="inline font-bold">{copy.paymentStatusTitle}: </dt>
                          <dd
                            className={`inline font-bold ${
                              order.paymentStatus === "verified"
                                ? "text-[#0F766E] dark:text-[#2DD4BF]"
                                : order.paymentStatus === "rejected"
                                  ? "text-red-700 dark:text-red-300"
                                  : "text-amber-700 dark:text-amber-300"
                            }`}
                          >
                            {getPaymentStatusLabel(order)}
                          </dd>
                        </div>
                      </dl>
                      {typeof order.paymentProof === "string" &&
                        order.paymentProof.startsWith("data:image/") && (
                        <div className="mt-3">
                          <p className="text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                            {paymentCopy.paymentProofPreview}
                          </p>
                          <img
                            src={order.paymentProof}
                            alt={paymentCopy.paymentProofPreview}
                            className="mt-2 max-h-56 w-full rounded-xl border border-[#E8D8C3] object-contain dark:border-[#123B38]"
                          />
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {normalizeOrderStatus(order.status || "new") !== "cancelled" && (
                          <button
                            type="button"
                            onClick={() => changePaymentStatus(order.id, "verified")}
                            className={`rounded-full bg-[#FF8A65] px-4 py-2 text-xs font-bold text-[#073B3A] dark:bg-[#FF8A65] dark:text-[#073B3A] ${focusRing}`}
                          >
                            {copy.verifyPayment}
                          </button>
                        )}
                        {order.paymentMethod !== "cash" &&
                          normalizeOrderStatus(order.status || "new") !== "cancelled" && (
                          <button
                            type="button"
                            onClick={() => changePaymentStatus(order.id, "rejected")}
                            className={`rounded-full border border-[#E8D8C3] px-4 py-2 text-xs font-bold text-[#5C7A76] dark:border-[#123B38] dark:text-[#B9D2CC] ${focusRing}`}
                          >
                            {copy.rejectPayment}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.orderItems}
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-3 text-sm text-[#5C7A76] dark:text-[#B9D2CC]"
                        >
                          <span>{item.name} × {item.qty}</span>
                          <span className="shrink-0 font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                            {formatPrice(item.price * item.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <OrderBreakdown
                      breakdown={getOrderBreakdown(order)}
                      labels={{ subtotal: copy.subtotal, deliveryFee: copy.deliveryFee, total: copy.orderTotal }}
                      formatPrice={formatPrice}
                      className="mt-4 border-t border-[#E8D8C3] pt-3 dark:border-[#123B38]"
                    />
                  </div>
                </div>
              </article>
            ))}
        </div>
      )}
    </section>
  );
}
