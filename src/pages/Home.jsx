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
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E3EEFA] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#0C1636]";

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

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
        className="bg-[#E3EEFA] py-16 transition-colors duration-300 dark:bg-[#0C1636] sm:py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal className="text-center">
            <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
              {menu.eyebrow}
            </p>
            <h2
              id="home-menu-heading"
              className="mt-2 font-heading text-3xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-4xl"
            >
              {homeHighlight.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
              {homeHighlight.subtitle}
            </p>
          </Reveal>

          <ul className="mt-10 divide-y divide-[#C9DAEE] border-y border-[#C9DAEE] dark:divide-[#1C2B55] dark:border-[#1C2B55]">
            {highlightedDishes.map((dish, index) => {
              const dishName = lang === "ar" ? dish.nameAr : dish.nameEn;
              return (
                <Reveal
                  as="li"
                  key={dish.id}
                  delay={index * 90}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-5 sm:py-6"
                >
                  <div className="shrink-0 overflow-hidden rounded-2xl border border-[#C9DAEE] bg-[#F7FAFF] dark:border-[#1C2B55] dark:bg-[#050B24]">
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
                      <h3 className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
                        {dishName}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="min-w-[1.5rem] flex-1 border-b-2 border-dotted border-[#C9DAEE] dark:border-[#1C2B55]"
                      />
                      <span className="shrink-0 font-heading text-lg font-bold text-[#1F6FB5] dark:text-[#6BC7F8] sm:text-xl">
                        {lang === "ar" ? `${dish.price} ج.م` : `${dish.price} EGP`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-base">
                      {lang === "ar" ? dish.descriptionAr : dish.descriptionEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(addToCart(dish))}
                      className={`mt-4 rounded-full border border-[#C9DAEE] px-5 py-2 text-sm font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRingLight}`}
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
              className={`inline-flex items-center gap-2 rounded-full border border-[#C9DAEE] bg-[#F7FAFF] px-7 py-3 text-sm font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] sm:text-base ${focusRingLight}`}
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
        className="bg-[#F7FAFF] py-16 transition-colors duration-300 dark:bg-[#050B24] sm:py-20"
      >
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
            {homeBooking.eyebrow}
          </p>
          <h2
            id="home-booking-heading"
            className="mt-2 font-heading text-3xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-4xl"
          >
            {homeBooking.title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
            {homeBooking.subtitle}
          </p>
          <div className="mt-8">
            <Link
              to="/reservation"
              className={`inline-block rounded-full bg-[#6BC7F8] px-8 py-3.5 text-base font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF] ${focusRingPage}`}
            >
              {homeBooking.cta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
