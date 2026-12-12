import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiAnchor, FiHeart, FiSun } from "react-icons/fi";
import seafoodImg from "../assets/mawga-seafood.png";
import interiorImg from "../assets/gallery-interior.jpg";
import { translations } from "../data/translations";
import Reveal from "../components/Reveal";

const valueIcons = {
  anchor: FiAnchor,
  sun: FiSun,
  heart: FiHeart,
};

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#062625]";

export default function About() {
  const lang = useSelector((state) => state.language.lang);
  const { aboutPage } = translations[lang];

  return (
    <>
      {/* Page Header */}
      <section className="bg-[#FFF8EE] pt-14 pb-12 transition-colors duration-300 dark:bg-[#062625] sm:pt-20 sm:pb-16">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {aboutPage.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-5xl">
            {aboutPage.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-lg">
            {aboutPage.subtitle}
          </p>
        </Reveal>
      </section>

      {/* Story Split Section */}
      <section className="border-y border-[#E8D8C3] bg-[#FFF1E0] py-14 transition-colors duration-300 dark:border-[#1C4F4B] dark:bg-[#0B3533] sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl">
              {aboutPage.storyHeading}
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-lg">
              {aboutPage.storyParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <Reveal className="relative mx-auto w-full max-w-xl" delay={120}>
            <div className="animate-fade-in overflow-hidden rounded-3xl border border-[#E8D8C3] bg-[#FFF8EE] shadow-lg dark:border-[#1C4F4B] dark:bg-[#062625]">
              <img
                src={seafoodImg}
                alt={aboutPage.imageAlt}
                className="animate-image-zoom aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="animate-soft-float absolute -bottom-6 -start-3 hidden w-36 overflow-hidden rounded-2xl border-4 border-[#FFF1E0] shadow-xl dark:border-[#0B3533] sm:block">
              <img
                src={interiorImg}
                alt=""
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Core Values & CTAs */}
      <section className="bg-[#FFF8EE] py-14 transition-colors duration-300 dark:bg-[#062625] sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal as="h2" className="text-center font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl">
            {aboutPage.valuesTitle}
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {aboutPage.values.map((item) => {
              const Icon = valueIcons[item.icon] || FiAnchor;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/45 p-6 dark:border-[#1C4F4B] dark:bg-[#0B3533]/45 sm:p-7"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D8C3] bg-[#FFF8EE] text-xl text-[#0F766E] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#2DD4BF]">
                    <Icon aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-base">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/menu"
              className={`w-full rounded-full bg-[#FF8A65] px-8 py-3.5 text-center text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] sm:w-auto ${focusRingPage}`}
            >
              {aboutPage.menuCta}
            </Link>
            <Link
              to="/reservation"
              className={`w-full rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-8 py-3.5 text-center text-base font-bold text-[#073B3A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] sm:w-auto ${focusRingPage}`}
            >
              {aboutPage.bookCta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
