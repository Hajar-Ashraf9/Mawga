// Shared subtotal / delivery fee / total rows used by cart, confirmation,
// tracking and admin. Old orders without a delivery fee show the total only.
export default function OrderBreakdown({
  breakdown,
  labels,
  formatPrice,
  itemsCount,
  large = false,
  className = "",
}) {
  const { subtotal, deliveryFee, total, hasBreakdown } = breakdown;
  const rowClass =
    "flex items-center justify-between gap-3 text-[#5C7A76] dark:text-[#B9D2CC]";

  return (
    <dl className={`space-y-2 text-sm ${className}`}>
      {itemsCount != null && labels.itemsCount && (
        <div className={rowClass}>
          <dt>{labels.itemsCount}</dt>
          <dd className="font-bold">{itemsCount}</dd>
        </div>
      )}
      {hasBreakdown && (
        <>
          <div className={rowClass}>
            <dt>{labels.subtotal}</dt>
            <dd className="font-bold">{formatPrice(subtotal)}</dd>
          </div>
          <div className={rowClass}>
            <dt>{labels.deliveryFee}</dt>
            <dd className="font-bold">{formatPrice(deliveryFee)}</dd>
          </div>
        </>
      )}
      <div className={`flex items-center justify-between gap-3 border-t border-[#E8D8C3] font-heading font-bold ${large ? "pt-4 text-2xl" : "pt-3 text-xl"} text-[#073B3A] dark:border-[#123B38] dark:text-[#FFF4E6]`}>
        <dt>{labels.total}</dt>
        <dd className="text-[#F2704F] dark:text-[#FFAB91]">{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}
