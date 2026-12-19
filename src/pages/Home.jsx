import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Hero from "../components/Hero";
import { translations } from "../data/translations";
import { getMenuItems } from "../services/menuService";
import useAddToCartToast from "../hooks/useAddToCartToast";
import Toast from "../components/admin/Toast";
import Reveal from "../components/Reveal";
import DishImage from "../components/DishImage";

const focusRingLight =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF1E0] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#072A28]";

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#041817]";

export default function Home() {
  const lang = useSelector((state) => state.language.lang);
  const { addDish, isInCart, toast, toastAction } = useAddToCartToast();
  const { menu, homeHighlight, homeBooking } = translations[lang];
  const [highlightedDishes, setHighlightedDishes] = useState([]);
  const ArrowIcon = lang === "ar" ? FiArrowLeft : FiArrowRight;

  useEffect(() => {
    let active = true;
    getMenuItems()
      .then((items) => {
        if (active) setHighlightedDishes(items.filter((item) => item.available).slice(0, 3));
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Hero />
      <Toast toast={toast} action={toastAction} />

      {/* Short Menu Highlight */}
      <section
        aria-labelledby="home-menu-heading"
        className="bg-[#FFF1E0] py-16 transition-colors duration-300 dark:bg-[#072A28] sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="text-center">
            <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
              {menu.eyebrow}
            </p>
            <h2
              id="home-menu-heading"
              className="heading-reveal mt-2 font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl"
            >
              {homeHighlight.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
              {homeHighlight.subtitle}
            </p>
          </Reveal>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {highlightedDishes.map((dish, index) => {
              const dishName = lang === "ar" ? dish.nameAr : dish.nameEn;
              return (
                <Reveal
                  as="li"
                  key={dish.id}
                  delay={index * 90}
                  className="card-hover-lift group flex flex-col overflow-hidden rounded-3xl border border-[#E8D8C3] bg-white shadow-sm transition-colors dark:border-[#123B38] dark:bg-[#041817]"
                >
                  <div className="overflow-hidden bg-[#FFF8EE] dark:bg-[#041817]">
                    <DishImage
                      dish={dish}
                      alt={dishName}
                      width={112}
                      height={96}
                      className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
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
                        {lang === "ar" ? `${dish.price} ج.م` : `${dish.price} EGP`}
                      </span>
                      <button
                        type="button"
                        onClick={() => addDish(dish)}
                        disabled={isInCart(dish.id)}
 aria-disabled={isInCart(dish.id)}
 className={`${isInCart(dish.id) ? "" : "btn-shine"} shrink-0 rounded-lg border border-[#0F766E] px-4 py-2 text-sm font-bold text-[#0F766E] transition-colors enabled:hover:bg-[#0F766E] enabled:hover:text-[#FFFFFF] dark:border-[#2DD4BF] dark:text-[#2DD4BF] dark:enabled:hover:bg-[#2DD4BF] dark:enabled:hover:text-[#041817] disabled:cursor-not-allowed disabled:border-[#E8D8C3] disabled:bg-[#FFF1E0] disabled:text-[#5C7A76] dark:disabled:border-[#123B38] dark:disabled:bg-[#072A28] dark:disabled:text-[#B9D2CC] ${focusRingLight}`}
                      >
                        {isInCart(dish.id) ? translations[lang].cartPage.inCart : homeHighlight.addToCart}
                      </button>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>

          <div className="mt-8 text-center">
            <Link
              to="/menu"
              className={`btn-shine inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-7 py-3 text-sm font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] sm:text-base ${focusRingLight}`}
            >
              <span>{homeHighlight.cta}</span>
              <ArrowIcon aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Book a Table CTA */}
      <section
        aria-labelledby="home-booking-heading"
        className="bg-[#FFF8EE] py-16 transition-colors duration-300 dark:bg-[#041817] sm:py-20"
      >
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <Reveal>
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {homeBooking.eyebrow}
          </p>
          <h2
            id="home-booking-heading"
            className="heading-reveal mt-2 font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl"
          >
            {homeBooking.title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
            {homeBooking.subtitle}
          </p>
          <div className="mt-8">
            <Link
              to="/reservation"
              className={`btn-shine cta-pulse inline-block rounded-full bg-[#FF8A65] px-8 py-3.5 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRingPage}`}
            >
              {homeBooking.cta}
            </Link>
          </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
