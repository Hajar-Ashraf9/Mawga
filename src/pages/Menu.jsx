import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiImage } from "react-icons/fi";
import { translations } from "../data/translations";
import { getMenuItems } from "../services/menuService";
import useAddToCartToast from "../hooks/useAddToCartToast";
import Toast from "../components/admin/Toast";
import Reveal from "../components/Reveal";

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#041817]";

// Categories whose dishes are served with the rice/salad/bread described in menu.note.
const servingNoteCategories = ["grills", "fried"];

export default function Menu() {
  const lang = useSelector((state) => state.language.lang);
  const { addDish, isInCart, toast, toastAction } = useAddToCartToast();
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
      <Toast toast={toast} action={toastAction} />
      {/* Page Header & Category Filter */}
      <section className="bg-[#FFF8EE] pt-14 pb-10 transition-colors duration-300 dark:bg-[#041817] sm:pt-20 sm:pb-12">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {menuPage.eyebrow}
          </p>
          <h1 className="heading-reveal mt-2 font-heading text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-5xl">
            {menuPage.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-lg">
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
              className={`btn-shine rounded-full border px-4 py-2 text-sm font-bold transition-colors ${focusRingPage} ${
                activeCategory === "all"
                  ? "border-[#0F766E] bg-[#FF8A65] text-[#073B3A] dark:border-[#2DD4BF] dark:bg-[#FF8A65] dark:text-[#073B3A]"
                  : "border-[#E8D8C3] bg-[#FFF1E0]/60 text-[#073B3A] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:bg-[#072A28]/60 dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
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
                  className={`btn-shine rounded-full border px-4 py-2 text-sm font-bold transition-colors ${focusRingPage} ${
                    selected
                      ? "border-[#0F766E] bg-[#FF8A65] text-[#073B3A] dark:border-[#2DD4BF] dark:bg-[#FF8A65] dark:text-[#073B3A]"
                      : "border-[#E8D8C3] bg-[#FFF1E0]/60 text-[#073B3A] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:bg-[#072A28]/60 dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
                  }`}
                >
                  {cat.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categorized Dotted-Leader Menu List */}
      <section className="border-t border-[#E8D8C3] bg-[#FFF1E0] py-14 transition-colors duration-300 dark:border-[#123B38] dark:bg-[#072A28] sm:py-20">
        <div className="mx-auto max-w-6xl space-y-14 px-4 sm:px-6">
          {loading ? (
            <p
              role="status"
              className="py-10 text-center text-base text-[#5C7A76] dark:text-[#B9D2CC]"
            >
              {menuPage.loading}
            </p>
          ) : (
            visibleCategories.map((category) => {
              const dishes = menuItems.filter((item) => item.category === category.id);
              if (dishes.length === 0) return null;

              return (
                <Reveal key={category.id}>
                  <h2 className="heading-reveal font-heading text-2xl font-bold text-[#0F766E] dark:text-[#2DD4BF] sm:text-3xl">
                    {category.title}
                  </h2>

                  <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {dishes.map((dish, index) => {
                      const dishName = lang === "ar" ? dish.nameAr : dish.nameEn;
                      return (
                        <Reveal
                          as="li"
                          key={dish.id}
                          delay={Math.min(index * 60, 240)}
                          className="card-hover-lift group flex flex-col overflow-hidden rounded-3xl border border-[#E8D8C3] bg-white shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#041817]"
                        >
                          <div className="overflow-hidden bg-[#FFF8EE] dark:bg-[#041817]">
                            {dish.imageUrl ? (
                              <img
                                src={dish.imageUrl}
                                alt={dishName}
                                loading="lazy"
                                className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div
                                aria-hidden="true"
                                className="flex h-48 w-full items-center justify-center text-[#0F766E]/50 dark:text-[#2DD4BF]/50"
                              >
                                <FiImage className="text-2xl" />
                              </div>
                            )}
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col p-5 text-center sm:p-6">
                            <h3 className="font-heading text-xl font-semibold leading-relaxed text-[#0F766E] dark:text-[#2DD4BF]">
                              {dishName}
                            </h3>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
                              {lang === "ar" ? dish.descriptionAr : dish.descriptionEn}
                            </p>
                            <div className="mt-4 flex items-center justify-between gap-3">
                              <span className="inline-block shrink-0 font-heading text-xl font-bold text-[#F2704F] transition-transform duration-300 group-hover:scale-110 dark:text-[#FFAB91]">
                                {formatPrice(dish.price)}
                              </span>
                              <button
                                type="button"
                                onClick={() => addDish(dish)}
                                disabled={isInCart(dish.id)}
 aria-disabled={isInCart(dish.id)}
 className={`${isInCart(dish.id) ? "" : "btn-shine"} shrink-0 rounded-lg border border-[#0F766E] px-4 py-2 text-sm font-bold text-[#0F766E] transition-colors enabled:hover:bg-[#0F766E] enabled:hover:text-[#FFFFFF] dark:border-[#2DD4BF] dark:text-[#2DD4BF] dark:enabled:hover:bg-[#2DD4BF] dark:enabled:hover:text-[#041817] disabled:cursor-not-allowed disabled:border-[#E8D8C3] disabled:bg-[#FFF1E0] disabled:text-[#5C7A76] dark:disabled:border-[#123B38] dark:disabled:bg-[#072A28] dark:disabled:text-[#B9D2CC] ${focusRingPage}`}
                              >
                                {isInCart(dish.id) ? translations[lang].cartPage.inCart : menuPage.addToCart}
                              </button>
                            </div>
                          </div>
                        </Reveal>
                      );
                    })}
                  </ul>

                  {servingNoteCategories.includes(category.id) && (
                    <p className="mt-5 text-center text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                      {menu.note}
                    </p>
                  )}
                </Reveal>
              );
            })
          )}

          {!loading && menuItems.length === 0 && (
            <p className="py-10 text-center text-base text-[#5C7A76] dark:text-[#B9D2CC]">
              {menuPage.empty}
            </p>
          )}

        </div>
      </section>

      {/* Bottom Booking Prompt */}
      <section className="bg-[#FFF8EE] py-14 text-center transition-colors duration-300 dark:bg-[#041817] sm:py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <p className="text-base font-medium text-[#5C7A76] dark:text-[#B9D2CC] sm:text-lg">
            {menuPage.bookingPrompt}
          </p>
          <Link
            to="/reservation"
            className={`btn-shine mt-5 inline-block rounded-full bg-[#FF8A65] px-8 py-3.5 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRingPage}`}
          >
            {menuPage.bookingCta}
          </Link>
        </div>
      </section>
    </>
  );
}
