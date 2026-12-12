import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Hero from "../components/Hero";
import { translations } from "../data/translations";
import { getMenuItems } from "../services/menuService";
import { addToCart } from "../store/cartSlice";
import Reveal from "../components/Reveal";
import DishImage from "../components/DishImage";

const focusRingLight =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF1E0] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#0B3533]";

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#062625]";

export default function Home() {
  const lang = useSelector((state) => state.language.lang);
  const dispatch = useDispatch();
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

      {/* Short Menu Highlight */}
      <section
        aria-labelledby="home-menu-heading"
        className="bg-[#FFF1E0] py-16 transition-colors duration-300 dark:bg-[#0B3533] sm:py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal className="text-center">
            <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
              {menu.eyebrow}
            </p>
            <h2
              id="home-menu-heading"
              className="mt-2 font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl"
            >
              {homeHighlight.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
              {homeHighlight.subtitle}
            </p>
          </Reveal>

          <ul className="mt-10 divide-y divide-[#E8D8C3] border-y border-[#E8D8C3] dark:divide-[#1C4F4B] dark:border-[#1C4F4B]">
            {highlightedDishes.map((dish, index) => {
              const dishName = lang === "ar" ? dish.nameAr : dish.nameEn;
              return (
                <Reveal
                  as="li"
                  key={dish.id}
                  delay={index * 90}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-5 sm:py-6"
                >
                  <div className="shrink-0 overflow-hidden rounded-2xl border border-[#E8D8C3] bg-[#FFF8EE] dark:border-[#1C4F4B] dark:bg-[#062625]">
                    <DishImage
                      dish={dish}
                      alt={dishName}
                      width={112}
                      height={96}
                      className="h-44 w-full object-cover sm:h-24 sm:w-28"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-3">
                      <h3 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-2xl">
                        {dishName}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="min-w-[1.5rem] flex-1 border-b-2 border-dotted border-[#E8D8C3] dark:border-[#1C4F4B]"
                      />
                      <span className="shrink-0 font-heading text-lg font-bold text-[#0F766E] dark:text-[#2DD4BF] sm:text-xl">
                        {lang === "ar" ? `${dish.price} ج.م` : `${dish.price} EGP`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-base">
                      {lang === "ar" ? dish.descriptionAr : dish.descriptionEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(addToCart(dish))}
                      className={`mt-4 rounded-full border border-[#E8D8C3] px-5 py-2 text-sm font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#1C4F4B] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#062625] ${focusRingLight}`}
                    >
                      {homeHighlight.addToCart}
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </ul>

          <div className="mt-8 text-center">
            <Link
              to="/menu"
              className={`inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-7 py-3 text-sm font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#062625] sm:text-base ${focusRingLight}`}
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
        className="bg-[#FFF8EE] py-16 transition-colors duration-300 dark:bg-[#062625] sm:py-20"
      >
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {homeBooking.eyebrow}
          </p>
          <h2
            id="home-booking-heading"
            className="mt-2 font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl"
          >
            {homeBooking.title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
            {homeBooking.subtitle}
          </p>
          <div className="mt-8">
            <Link
              to="/reservation"
              className={`inline-block rounded-full bg-[#FF8A65] px-8 py-3.5 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRingPage}`}
            >
              {homeBooking.cta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
