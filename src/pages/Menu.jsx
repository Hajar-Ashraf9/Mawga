import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiImage } from "react-icons/fi";
import { translations } from "../data/translations";
import { getMenuItems } from "../services/menuService";
import { addToCart } from "../store/cartSlice";
import Reveal from "../components/Reveal";

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

export default function Menu() {
  const lang = useSelector((state) => state.language.lang);
  const dispatch = useDispatch();
  const { menu, menuPage } = translations[lang];
  const [activeCategory, setActiveCategory] = useState("all");
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMenuItems()
      .then((items) => {
        if (active) setMenuItems(items.filter((item) => item.available));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleCategories =
    activeCategory === "all"
      ? menuPage.categories
      : menuPage.categories.filter((cat) => cat.id === activeCategory);

  const formatPrice = (price) =>
    lang === "ar" ? `${price} ج.م` : `${price} EGP`;

  return (
    <>
      {/* Page Header & Category Filter */}
      <section className="bg-[#F7FAFF] pt-14 pb-10 transition-colors duration-300 dark:bg-[#050B24] sm:pt-20 sm:pb-12">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
            {menuPage.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-5xl">
            {menuPage.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
            {menuPage.subtitle}
          </p>

          {/* Category Filter Tabs */}
          <div
            role="group"
            aria-label={menuPage.title}
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              aria-pressed={activeCategory === "all"}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${focusRingPage} ${
                activeCategory === "all"
                  ? "border-[#1F6FB5] bg-[#6BC7F8] text-[#000438] dark:border-[#6BC7F8] dark:bg-[#6BC7F8] dark:text-[#000438]"
                  : "border-[#C9DAEE] bg-[#E3EEFA]/60 text-[#000438] hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#0C1636]/60 dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8]"
              }`}
            >
              {menuPage.allCategories}
            </button>

            {menuPage.categories.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  aria-pressed={selected}
                  className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${focusRingPage} ${
                    selected
                      ? "border-[#1F6FB5] bg-[#6BC7F8] text-[#000438] dark:border-[#6BC7F8] dark:bg-[#6BC7F8] dark:text-[#000438]"
                      : "border-[#C9DAEE] bg-[#E3EEFA]/60 text-[#000438] hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#0C1636]/60 dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8]"
                  }`}
                >
                  {cat.title}
                </button>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* Categorized Dotted-Leader Menu List */}
      <section className="border-t border-[#C9DAEE] bg-[#E3EEFA] py-14 transition-colors duration-300 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:py-20">
        <div className="mx-auto max-w-3xl space-y-14 px-4 sm:px-6">
          {loading ? (
            <p
              role="status"
              className="py-10 text-center text-base text-[#4A5F85] dark:text-[#A5B5D6]"
            >
              {menuPage.loading}
            </p>
          ) : (
            visibleCategories.map((category) => {
              const dishes = menuItems.filter((item) => item.category === category.id);
              if (dishes.length === 0) return null;

              return (
                <Reveal key={category.id}>
                  <h2 className="font-heading text-2xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8] sm:text-3xl">
                    {category.title}
                  </h2>

                  <ul className="mt-5 divide-y divide-[#C9DAEE] border-y border-[#C9DAEE] dark:divide-[#1C2B55] dark:border-[#1C2B55]">
                    {dishes.map((dish, index) => {
                      const dishName = lang === "ar" ? dish.nameAr : dish.nameEn;
                      return (
                        <Reveal
                          as="li"
                          key={dish.id}
                          delay={index * 75}
                          className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-5 sm:py-6"
                        >
                          <div className="shrink-0 overflow-hidden rounded-2xl border border-[#C9DAEE] bg-[#F7FAFF] dark:border-[#1C2B55] dark:bg-[#050B24]">
                            {dish.imageUrl ? (
                              <img
                                src={dish.imageUrl}
                                alt={dishName}
                                loading="lazy"
                                className="h-44 w-full object-cover sm:h-24 sm:w-28"
                              />
                            ) : (
                              <div
                                aria-hidden="true"
                                className="flex h-44 w-full items-center justify-center text-[#1F6FB5]/50 dark:text-[#6BC7F8]/50 sm:h-24 sm:w-28"
                              >
                                <FiImage className="text-2xl" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-3">
                              <h3 className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
                                {dishName}
                              </h3>
                              <span
                                aria-hidden="true"
                                className="min-w-[1.5rem] flex-1 border-b-2 border-dotted border-[#C9DAEE] dark:border-[#1C2B55]"
                              />
                              <span className="shrink-0 font-heading text-lg font-bold text-[#1F6FB5] dark:text-[#6BC7F8] sm:text-xl">
                                {formatPrice(dish.price)}
                              </span>
                            </div>
                            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-base">
                              {lang === "ar" ? dish.descriptionAr : dish.descriptionEn}
                            </p>
                            <button
                              type="button"
                              onClick={() => dispatch(addToCart(dish))}
                              className={`mt-3 rounded-full border border-[#C9DAEE] px-5 py-2 text-sm font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRingPage}`}
                            >
                              {menuPage.addToCart}
                            </button>
                          </div>
                        </Reveal>
                      );
                    })}
                  </ul>
                </Reveal>
              );
            })
          )}

          {!loading && menuItems.length === 0 && (
            <p className="py-10 text-center text-base text-[#4A5F85] dark:text-[#A5B5D6]">
              {menuPage.empty}
            </p>
          )}

          <p className="pt-2 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
            {menu.note}
          </p>
        </div>
      </section>

      {/* Bottom Booking Prompt */}
      <section className="bg-[#F7FAFF] py-14 text-center transition-colors duration-300 dark:bg-[#050B24] sm:py-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <p className="text-base font-medium text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
            {menuPage.bookingPrompt}
          </p>
          <Link
            to="/reservation"
            className={`mt-5 inline-block rounded-full bg-[#6BC7F8] px-8 py-3.5 text-base font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF] ${focusRingPage}`}
          >
            {menuPage.bookingCta}
          </Link>
        </div>
      </section>
    </>
  );
}
