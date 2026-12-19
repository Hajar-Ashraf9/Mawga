import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import heroImg from "../assets/mawga-hero-teal-peach.jpg";
import { translations } from "../data/translations";
import { getHeroImage } from "../services/siteSettingsService";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF1E0] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#072A28]";

export default function Hero() {
  const lang = useSelector((state) => state.language.lang);
  const { hero } = translations[lang];
  const heroImageSrc = getHeroImage() || heroImg;

  return (
    <section
      id="hero"
      aria-label={hero.title}
      className="relative overflow-hidden bg-[#FFF1E0] pt-24 pb-12 transition-colors duration-300 dark:bg-[#072A28] sm:pt-24 md:pb-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <span className="hero-bubble absolute bottom-24 left-[6%] h-2 w-2 rounded-full border border-[#FF8A65]/60 sm:left-[10%] sm:h-3 sm:w-3" />
        <span className="hero-bubble-delayed absolute bottom-32 left-[18%] h-1.5 w-1.5 rounded-full border border-[#0F766E]/45 dark:border-[#2DD4BF]/50 sm:left-[22%] sm:h-2 sm:w-2" />
        <span className="hero-bubble-fast absolute bottom-16 left-[46%] h-2.5 w-2.5 rounded-full border border-[#FF8A65]/50 sm:h-3.5 sm:w-3.5" />
        <span className="hero-bubble-slow absolute bottom-20 right-[6%] h-3 w-3 rounded-full border border-[#FF8A65]/50 sm:right-[10%] sm:h-4 sm:w-4" />
        <span className="hero-bubble-delayed absolute bottom-28 right-[20%] h-1.5 w-1.5 rounded-full border border-[#0F766E]/40 dark:border-[#2DD4BF]/45 sm:right-[24%] sm:h-2 sm:w-2" />
        <span className="hero-bubble-slow absolute bottom-12 right-[42%] h-2 w-2 rounded-full border border-[#0F766E]/40 dark:border-[#2DD4BF]/45 sm:h-2.5 sm:w-2.5" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2 lg:gap-14">
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-center md:text-start"
        >
          <span className="hero-enter-tag inline-block rounded-full bg-[#0F766E]/10 px-4 py-1.5 text-xs font-bold tracking-wide text-[#0F766E] dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF] sm:text-sm">
            {hero.eyebrow}
          </span>

          <h1 className="hero-enter-title mt-4 font-heading text-[clamp(4.25rem,11vw,8.5rem)] font-bold leading-[0.86] tracking-tight text-[#073B3A] dark:text-[#FFF4E6] md:text-[clamp(5.25rem,8vw,8.5rem)]">
            {hero.title}
          </h1>

          <p className="mt-5 max-w-xl [text-wrap:pretty] text-base leading-relaxed text-[#173F3E] dark:text-[#B9D2CC] sm:text-lg">
            {hero.subtitle.replace(/ (\S+)$/, "\u00A0$1").split(" ").map((word, index) => (
              <span key={`${word}-${index}`}>
                <span
                  className="hero-word"
                  style={{ animationDelay: `${450 + index * 45}ms` }}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
          </p>

          <div className="hero-enter-actions mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            <Link
              to="/menu"
              className={`hero-primary-shine rounded-full bg-[#FF8A65] px-7 py-3 text-center text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#FFF8EE] dark:hover:text-[#073B3A] sm:text-base ${focusRing}`}
            >
              {hero.primaryCta}
            </Link>
            <Link
              to="/reservation"
              className={`btn-shine rounded-full border border-[#0F766E] px-7 py-3 text-center text-sm font-bold text-[#0F766E] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:border-[#2DD4BF] dark:text-[#2DD4BF] dark:hover:bg-[#2DD4BF] dark:hover:text-[#041817] sm:text-base ${focusRing}`}
            >
              {hero.secondaryCta}
            </Link>
          </div>
        </div>

        <div className="hero-image-enter relative">
          <div className="overflow-hidden rounded-3xl border border-[#E8D8C3] shadow-xl dark:border-[#123B38]">
            <img
              src={heroImageSrc}
              alt={hero.title}
              className="aspect-[4/3] w-full scale-[1.04] object-cover object-center lg:aspect-[5/4]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
