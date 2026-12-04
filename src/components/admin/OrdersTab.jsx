
export default function OrdersTab({ 
  orders, 
  ordersLoading, 
  copy, 
  lang, 
  statusLabels, 
  formatPrice, 
  formatDate, 
  changeOrderStatus, 
  getPaymentMethodLabel, 
  getPaymentStatusLabel, 
  paymentCopy, 
  getPaymentProviderLabel, 
  changePaymentStatus,
  focusRing 
}) {
  return (
    <div className="rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA] p-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-6 animate-in fade-in duration-500">
      <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
        {copy.ordersTitle}
      </h2>

      {ordersLoading ? (
        <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersLoading}
        </p>
      ) : orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersEmpty}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {[...orders]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-[#C9DAEE] bg-[#F7FAFF]/70 p-4 dark:border-[#1C2B55] dark:bg-[#050B24]/50 sm:p-5"
              >
                {/* Content truncated for brevity - keeping logic consistent with original Admin.jsx */}
                <div className="flex flex-col gap-3 border-b border-[#C9DAEE] pb-4 dark:border-[#1C2B55] sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                      {copy.orderNumber} #{order.id.replace("order-", "").slice(-8)}
                    </p>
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
                        <div>
                          <dt className="inline font-bold">{copy.paymentStatusTitle}: </dt>
                          <dd className={`inline font-bold ${order.paymentStatus === "verified" ? "text-[#1F6FB5] dark:text-[#6BC7F8]" : "text-amber-700 dark:text-amber-300"}`}>
                            {getPaymentStatusLabel(order.paymentStatus)}
                          </dd>
                        </div>
                      </dl>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => changePaymentStatus(order.id, "verified")}
                          className={`rounded-full bg-[#6BC7F8] px-4 py-2 text-xs font-bold text-[#000438] ${focusRing}`}
                        >
                          {copy.verifyPayment}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                      {copy.orderItems}
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-3 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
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
    </div>
  );
}
