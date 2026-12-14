import { useMemo, useState } from "react";
import { FiEdit2, FiList, FiPlus, FiTrash2 } from "react-icons/fi";

export default function MenuTab({
  items,
  loading,
  copy,
  lang,
  toggleAvailable,
  openEdit,
  removeDish,
  openAdd,
  focusRing,
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      const searchable = [
        item.nameAr,
        item.nameEn,
        item.descriptionAr,
        item.descriptionEn,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesCategory && (!term || searchable.includes(term));
    });
  }, [items, search, categoryFilter]);

  return (
    <section className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] p-5 shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#072A28] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF8A65] text-xl text-[#073B3A] shadow-sm">
            <FiList aria-hidden="true" />
          </span>
          <h2 className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.menuTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#FF8A65] px-5 py-2.5 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRing}`}
        >
          <FiPlus aria-hidden="true" />
          {copy.addDish}
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]" role="search">
        <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
          {copy.searchDishes}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchPlaceholder}
            className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-sm font-normal outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#041817] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
          />
        </label>
        <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
          {copy.category}
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-sm font-normal outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#041817] ${focusRing}`}
          >
            <option value="all">{copy.allCategories}</option>
            {Object.entries(copy.categories).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.loading}
        </p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.empty}
        </p>
      ) : filteredItems.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
          {copy.noDishesFound}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#E8D8C3] dark:border-[#123B38]">
          <div className="hidden grid-cols-[minmax(220px,1fr)_120px_110px_150px_110px] gap-4 border-b border-[#E8D8C3] bg-[#FFF8EE] px-5 py-3.5 text-xs font-bold text-[#5C7A76] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#B9D2CC] md:grid">
            <span>{copy.dishHeader}</span>
            <span>{copy.category}</span>
            <span>{copy.price}</span>
            <span>{copy.available}</span>
            <span>{copy.actionsHeader}</span>
          </div>
          <ul className="divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
            {filteredItems.map((item) => {
              const name = lang === "ar" ? item.nameAr : item.nameEn;
              return (
                <li
                  key={item.id}
                  className="grid gap-4 bg-[#FFF8EE]/60 px-5 py-4 transition-colors hover:bg-[#FFF1E0]/70 dark:bg-[#041817]/40 dark:hover:bg-[#072A28]/70 md:grid-cols-[minmax(220px,1fr)_120px_110px_150px_110px] md:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={name}
                        className="h-16 w-16 shrink-0 rounded-xl border border-[#E8D8C3] object-cover dark:border-[#123B38]"
                      />
                    ) : (
                      <div className="h-16 w-16 shrink-0 rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] dark:border-[#123B38] dark:bg-[#041817]" />
                    )}
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                        {item.nameAr}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                        {item.nameEn}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                        {lang === "ar" ? item.descriptionAr : item.descriptionEn}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                    {copy.categories[item.category]}
                  </span>
                  <span className="font-heading font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {lang === "ar" ? `${item.price} ج.م` : `${item.price} EGP`}
                  </span>
                  <div className="md:justify-self-start">
                    <button
                      type="button"
                      role="switch"
                      aria-label={`${copy.available}: ${name}`}
                      aria-checked={item.available}
                      onClick={() => toggleAvailable(item)}
                      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${focusRing} ${
                        item.available
                          ? "border-[#0F766E] bg-[#FF8A65] dark:border-[#2DD4BF] dark:bg-[#FF8A65]"
                          : "border-[#E8D8C3] bg-[#E8D8C3] dark:border-[#123B38] dark:bg-[#123B38]"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-[#FFF8EE] transition-transform ${
                          lang === "ar"
                            ? item.available
                              ? "-start-0.5"
                              : "-start-5"
                            : item.available
                              ? "start-6"
                              : "start-1"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`${copy.edit} ${name}`}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8D8C3] text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] ${focusRing}`}
                    >
                      <FiEdit2 aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDish(item)}
                      aria-label={`${copy.delete} ${name}`}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8D8C3] text-red-700 transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] dark:border-[#123B38] dark:text-red-300 dark:hover:border-[#7F1D1D] dark:hover:bg-[#450A0A]/60 ${focusRing}`}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
