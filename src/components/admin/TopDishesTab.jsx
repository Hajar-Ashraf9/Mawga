import { FiAward } from "react-icons/fi";

export default function TopDishesTab({ dishes, loading, copy, formatPrice }) {
  return (
    <section className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-5 shadow-sm transition-colors dark:border-[#1C4F4B] dark:bg-[#0B3533] sm:p-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF8A65] text-xl text-[#073B3A] shadow-sm">
          <FiAward aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
          {copy.topDishesTitle}
        </h2>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.ordersLoading}
        </p>
      ) : dishes.length === 0 ? (
        <p className="mt-6 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.topDishesEmpty}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#E8D8C3] dark:border-[#1C4F4B]">
          <div className="hidden grid-cols-[minmax(0,1fr)_140px_140px] gap-4 border-b border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-xs font-bold text-[#5C7A76] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#B9D2CC] sm:grid">
            <span>{copy.dishHeader}</span>
            <span>{copy.timesOrdered}</span>
            <span className="text-end">{copy.dishSalesTotal}</span>
          </div>
          <ul className="divide-y divide-[#E8D8C3] dark:divide-[#1C4F4B]">
            {dishes.map((dish, index) => (
              <li
                key={dish.id}
                className="grid gap-2 bg-[#FFF8EE]/50 px-4 py-3.5 dark:bg-[#062625]/40 sm:grid-cols-[minmax(0,1fr)_140px_140px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF1E0] text-xs font-bold text-[#0F766E] dark:bg-[#0B3533] dark:text-[#2DD4BF]">
                    {index + 1}
                  </span>
                  <span className="truncate font-heading text-base font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {dish.name}
                  </span>
                </div>
                <span className="text-sm font-semibold text-[#5C7A76] dark:text-[#B9D2CC]">
                  {dish.count} {copy.timesOrdered}
                </span>
                <span className="font-heading text-base font-bold text-[#0F766E] dark:text-[#2DD4BF] sm:text-end">
                  {formatPrice(dish.sales)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
