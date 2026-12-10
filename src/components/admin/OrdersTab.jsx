import { useState } from "react";
import { formatOrderNumber } from "../../services/orderService";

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
    <section className="mt-8 rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA] p-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-6">
      <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
        {copy.ordersTitle}
      </h2>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={copy.filterByStatus}>
        {statusFilters.map(([status, label]) => (
          <button
            key={status}
            type="button"
            aria-pressed={statusFilter === status}
            onClick={() => setStatusFilter(status)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${focusRing} ${
              statusFilter === status
                ? "border-[#1F6FB5] bg-[#1F6FB5] text-white dark:border-[#6BC7F8] dark:bg-[#6BC7F8] dark:text-[#050B24]"
                : "border-[#C9DAEE] bg-[#F7FAFF] text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {ordersLoading ? (
        <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersLoading}
        </p>
      ) : orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersEmpty}
        </p>
      ) : filteredOrders.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.noOrdersForFilter}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-[#C9DAEE] bg-[#F7FAFF]/70 p-4 dark:border-[#1C2B55] dark:bg-[#050B24]/50 sm:p-5"
              >
                <div className="flex flex-col gap-3 border-b border-[#C9DAEE] pb-4 dark:border-[#1C2B55] sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                        {copy.orderNumber} #{formatOrderNumber(order)}
                      </p>
                      {order.status === "new" && (
                        <span className="rounded-full bg-[#F2704F] px-2.5 py-1 text-xs font-bold text-white">
                          {copy.statusNew}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                    {copy.orderStatus}
                    <select
                      value={order.status}
                      onChange={(event) => changeOrderStatus(order.id, event.target.value)}
                      className={`mt-2 block min-w-44 rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-3 py-2 text-sm font-bold text-[#1F6FB5] outline-none dark:border-[#1C2B55] dark:bg-[#0C1636] dark:text-[#6BC7F8] ${focusRing}`}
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
                    <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
                      {copy.customer}: {order.customerName}
                    </h3>
                    <dl className="mt-3 space-y-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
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
                    <div className="mt-4 rounded-xl border border-[#C9DAEE] p-3 dark:border-[#1C2B55]">
                      <p className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                        {copy.paymentTitle}
                      </p>
                      <dl className="mt-2 space-y-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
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
                                ? "text-[#1F6FB5] dark:text-[#6BC7F8]"
                                : order.paymentStatus === "rejected"
                                  ? "text-red-700 dark:text-red-300"
                                  : "text-amber-700 dark:text-amber-300"
                            }`}
                          >
                            {getPaymentStatusLabel(order.paymentStatus)}
                          </dd>
                        </div>
                      </dl>
                      {typeof order.paymentProof === "string" &&
                        order.paymentProof.startsWith("data:image/") && (
                        <div className="mt-3">
                          <p className="text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                            {paymentCopy.paymentProofPreview}
                          </p>
                          <img
                            src={order.paymentProof}
                            alt={paymentCopy.paymentProofPreview}
                            className="mt-2 max-h-56 w-full rounded-xl border border-[#C9DAEE] object-contain dark:border-[#1C2B55]"
                          />
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => changePaymentStatus(order.id, "verified")}
                          className={`rounded-full bg-[#6BC7F8] px-4 py-2 text-xs font-bold text-[#000438] dark:bg-[#6BC7F8] dark:text-[#000438] ${focusRing}`}
                        >
                          {copy.verifyPayment}
                        </button>
                        {order.paymentMethod !== "cash" && (
                          <button
                            type="button"
                            onClick={() => changePaymentStatus(order.id, "rejected")}
                            className={`rounded-full border border-[#C9DAEE] px-4 py-2 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:text-[#A5B5D6] ${focusRing}`}
                          >
                            {copy.rejectPayment}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                      {copy.orderItems}
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-3 text-sm text-[#4A5F85] dark:text-[#A5B5D6]"
                        >
                          <span>{item.name} × {item.qty}</span>
                          <span className="shrink-0 font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                            {formatPrice(item.price * item.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 border-t border-[#C9DAEE] pt-3 font-heading text-xl font-bold text-[#000438] dark:border-[#1C2B55] dark:text-[#EAF2FF]">
                      {copy.orderTotal}: <span className="text-[#1F6FB5] dark:text-[#6BC7F8]">{formatPrice(order.total)}</span>
                    </p>
                  </div>
                </div>
              </article>
            ))}
        </div>
      )}
    </section>
  );
}
