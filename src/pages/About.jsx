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
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

export default function About() {
  const lang = useSelector((state) => state.language.lang);
  const { aboutPage } = translations[lang];

  return (
    <>
      {/* Page Header */}
      <section className="bg-[#F7FAFF] pt-14 pb-12 transition-colors duration-300 dark:bg-[#050B24] sm:pt-20 sm:pb-16">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
            {aboutPage.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-5xl">
            {aboutPage.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
            {aboutPage.subtitle}
          </p>
        </Reveal>
      </section>

      {/* Story Split Section */}
      <section className="border-y border-[#C9DAEE] bg-[#E3EEFA] py-14 transition-colors duration-300 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-heading text-3xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-4xl">
              {aboutPage.storyHeading}
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
              {aboutPage.storyParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <Reveal className="relative mx-auto w-full max-w-xl" delay={120}>
            <div className="animate-fade-in overflow-hidden rounded-3xl border border-[#C9DAEE] bg-[#F7FAFF] shadow-lg dark:border-[#1C2B55] dark:bg-[#050B24]">
              <img
                src={seafoodImg}
                alt={aboutPage.imageAlt}
                className="animate-image-zoom aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="animate-soft-float absolute -bottom-6 -start-3 hidden w-36 overflow-hidden rounded-2xl border-4 border-[#E3EEFA] shadow-xl dark:border-[#0C1636] sm:block">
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
      <section className="bg-[#F7FAFF] py-14 transition-colors duration-300 dark:bg-[#050B24] sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal as="h2" className="text-center font-heading text-3xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-4xl">
            {aboutPage.valuesTitle}
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {aboutPage.values.map((item) => {
              const Icon = valueIcons[item.icon] || FiAnchor;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA]/45 p-6 dark:border-[#1C2B55] dark:bg-[#0C1636]/45 sm:p-7"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9DAEE] bg-[#F7FAFF] text-xl text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8]">
                    <Icon aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-base">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/menu"
              className={`w-full rounded-full bg-[#6BC7F8] px-8 py-3.5 text-center text-base font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF] sm:w-auto ${focusRingPage}`}
            >
              {aboutPage.menuCta}
            </Link>
            <Link
              to="/reservation"
              className={`w-full rounded-full border border-[#C9DAEE] bg-[#F7FAFF] px-8 py-3.5 text-center text-base font-bold text-[#000438] transition-colors hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8] sm:w-auto ${focusRingPage}`}
            >
              {aboutPage.bookCta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
