import { FiAward } from "react-icons/fi";

export default function TopDishesTab({ dishes, loading, copy, formatPrice }) {
  return (
    <section className="rounded-2xl border border-[#C9DAEE] bg-white p-5 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6BC7F8] text-xl text-[#000438] shadow-sm">
          <FiAward aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.topDishesTitle}
        </h2>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.ordersLoading}
        </p>
      ) : dishes.length === 0 ? (
        <p className="mt-6 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.topDishesEmpty}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#C9DAEE] dark:border-[#1C2B55]">
          <div className="hidden grid-cols-[minmax(0,1fr)_140px_140px] gap-4 border-b border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6] sm:grid">
            <span>{copy.dishHeader}</span>
            <span>{copy.timesOrdered}</span>
            <span className="text-end">{copy.dishSalesTotal}</span>
          </div>
          <ul className="divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
            {dishes.map((dish, index) => (
              <li
                key={dish.id}
                className="grid gap-2 bg-[#F7FAFF]/50 px-4 py-3.5 dark:bg-[#050B24]/40 sm:grid-cols-[minmax(0,1fr)_140px_140px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E3EEFA] text-xs font-bold text-[#1F6FB5] dark:bg-[#0C1636] dark:text-[#6BC7F8]">
                    {index + 1}
                  </span>
                  <span className="truncate font-heading text-base font-bold text-[#000438] dark:text-[#EAF2FF]">
                    {dish.name}
                  </span>
                </div>
                <span className="text-sm font-semibold text-[#4A5F85] dark:text-[#A5B5D6]">
                  {dish.count} {copy.timesOrdered}
                </span>
                <span className="font-heading text-base font-bold text-[#1F6FB5] dark:text-[#6BC7F8] sm:text-end">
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
