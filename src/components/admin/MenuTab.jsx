import React from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function MenuTab({ 
  items, 
  loading, 
  copy, 
  lang, 
  toggleAvailable, 
  openEdit, 
  removeDish, 
  openAdd,
  focusRing 
}) {
  return (
    <div className="rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA] p-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.menuTitle}
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#6BC7F8] px-5 py-2.5 text-sm font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-white dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#F7FAFF] ${focusRing}`}
        >
          <FiPlus aria-hidden="true" />
          {copy.addDish}
        </button>
      </div>

      {loading ? (
        <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.loading}
        </p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.empty}
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#C9DAEE] dark:border-[#1C2B55]">
          <div className="hidden grid-cols-[minmax(0,1fr)_120px_110px_150px] gap-4 border-b border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6] md:grid">
            <span>{copy.dishNameEn}</span>
            <span>{copy.category}</span>
            <span>{copy.price}</span>
            <span>{copy.available}</span>
          </div>
          <ul className="divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
            {items.map((item) => {
              const name = lang === "ar" ? item.nameAr : item.nameEn;
              return (
                <li
                  key={item.id}
                  className="grid gap-4 bg-[#F7FAFF]/60 p-4 dark:bg-[#0C1636]/40 md:grid-cols-[minmax(0,1fr)_120px_110px_150px]"
                >
                  <div className="min-w-0">
                    <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
                      {name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                      {lang === "ar" ? item.descriptionAr : item.descriptionEn}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                    {copy.categories[item.category]}
                  </span>
                  <span className="font-heading font-bold text-[#000438] dark:text-[#EAF2FF]">
                    {lang === "ar" ? `${item.price} ج.م` : `${item.price} EGP`}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.available}
                      onClick={() => toggleAvailable(item)}
                      className={`relative h-7 w-12 rounded-full border transition-colors ${focusRing} ${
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
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`${copy.edit} ${name}`}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9DAEE] text-[#1F6FB5] dark:border-[#1C2B55] dark:text-[#6BC7F8] ${focusRing}`}
                    >
                      <FiEdit2 aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDish(item)}
                      aria-label={`${copy.delete} ${name}`}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9DAEE] text-red-700 dark:border-[#1C2B55] dark:text-red-300 ${focusRing}`}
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
    </div>
  );
}
