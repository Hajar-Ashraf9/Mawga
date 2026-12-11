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
    <section className="rounded-2xl border border-[#C9DAEE] bg-white p-5 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6BC7F8] text-xl text-[#000438] shadow-sm">
            <FiList aria-hidden="true" />
          </span>
          <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
            {copy.menuTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#6BC7F8] px-5 py-2.5 text-sm font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF] ${focusRing}`}
        >
          <FiPlus aria-hidden="true" />
          {copy.addDish}
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]" role="search">
        <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.searchDishes}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchPlaceholder}
            className={`mt-2 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-sm font-normal outline-none focus:border-[#1F6FB5] focus:ring-2 focus:ring-[#1F6FB5]/20 dark:border-[#1C2B55] dark:bg-[#050B24] dark:placeholder:text-[#A5B5D6] ${focusRing}`}
          />
        </label>
        <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.category}
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className={`mt-2 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-sm font-normal outline-none focus:border-[#1F6FB5] focus:ring-2 focus:ring-[#1F6FB5]/20 dark:border-[#1C2B55] dark:bg-[#050B24] ${focusRing}`}
          >
            <option value="all">{copy.allCategories}</option>
            {Object.entries(copy.categories).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.loading}
        </p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.empty}
        </p>
      ) : filteredItems.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.noDishesFound}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#C9DAEE] dark:border-[#1C2B55]">
          <div className="hidden grid-cols-[minmax(220px,1fr)_120px_110px_150px_110px] gap-4 border-b border-[#C9DAEE] bg-[#F7FAFF] px-5 py-3.5 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6] md:grid">
            <span>{copy.dishHeader}</span>
            <span>{copy.category}</span>
            <span>{copy.price}</span>
            <span>{copy.available}</span>
            <span>{copy.actionsHeader}</span>
          </div>
          <ul className="divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
            {filteredItems.map((item) => {
              const name = lang === "ar" ? item.nameAr : item.nameEn;
              return (
                <li
                  key={item.id}
                  className="grid gap-4 bg-[#F7FAFF]/60 px-5 py-4 transition-colors hover:bg-[#E3EEFA]/70 dark:bg-[#050B24]/40 dark:hover:bg-[#0C1636]/70 md:grid-cols-[minmax(220px,1fr)_120px_110px_150px_110px] md:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={name}
                        className="h-16 w-16 shrink-0 rounded-xl border border-[#C9DAEE] object-cover dark:border-[#1C2B55]"
                      />
                    ) : (
                      <div className="h-16 w-16 shrink-0 rounded-xl border border-[#C9DAEE] bg-[#E3EEFA] dark:border-[#1C2B55] dark:bg-[#050B24]" />
                    )}
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
                        {item.nameAr}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                        {item.nameEn}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                        {lang === "ar" ? item.descriptionAr : item.descriptionEn}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                    {copy.categories[item.category]}
                  </span>
                  <span className="font-heading font-bold text-[#000438] dark:text-[#EAF2FF]">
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
                          ? "border-[#1F6FB5] bg-[#6BC7F8] dark:border-[#6BC7F8] dark:bg-[#6BC7F8]"
                          : "border-[#C9DAEE] bg-[#C9DAEE] dark:border-[#1C2B55] dark:bg-[#1C2B55]"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-[#F7FAFF] transition-transform ${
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
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9DAEE] text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`}
                    >
                      <FiEdit2 aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDish(item)}
                      aria-label={`${copy.delete} ${name}`}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9DAEE] text-red-700 transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] dark:border-[#1C2B55] dark:text-red-300 dark:hover:border-[#7F1D1D] dark:hover:bg-[#450A0A]/60 ${focusRing}`}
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
