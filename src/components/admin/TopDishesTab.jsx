import { FiAward } from "react-icons/fi";
import DishImage from "../DishImage";
import {
  adminCard,
  adminIconChipPeach,
  adminTableHead,
  adminTableWrap,
} from "./adminStyles";

export default function TopDishesTab({ dishes, loading, copy, formatPrice }) {
  return (
    <section className={`${adminCard} p-5 sm:p-8`}>
      <div className="flex items-center gap-3">
        <span className={adminIconChipPeach}>
          <FiAward aria-hidden="true" />
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
          {copy.topDishesTitle}
        </h1>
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
        <div className={`mt-6 ${adminTableWrap}`}>
          <div className={`hidden grid-cols-[minmax(0,1fr)_140px_140px] gap-4 border-b border-[#E8D8C3] px-4 py-3 dark:border-[#123B38] sm:grid ${adminTableHead}`}>
            <span>{copy.dishHeader}</span>
            <span>{copy.timesOrdered}</span>
            <span className="text-end">{copy.dishSalesTotal}</span>
          </div>
          <ul className="divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
            {dishes.map((dish) => (
              <li
                key={dish.id}
                className="grid gap-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_140px_140px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <DishImage
                    dish={{ id: dish.id, imageUrl: dish.imageUrl }}
                    alt={dish.name}
                    width={48}
                    height={48}
                    className="h-12 w-12 shrink-0 rounded-2xl border border-[#E8D8C3] object-cover dark:border-[#123B38]"
                  />
                  <span className="truncate font-heading text-base font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {dish.name}
                  </span>
                </div>
                <span>
                  <span className="inline-flex rounded-full bg-[#FF8A65] px-3 py-1 text-sm font-bold text-[#073B3A]">
                    {dish.count} {copy.timesOrdered}
                  </span>
                </span>
                <span className="font-heading text-base font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-end">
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
