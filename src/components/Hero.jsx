import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import heroImg from "../assets/mawga-terrace.png";
import { translations } from "../data/translations";
import { getHeroImage } from "../services/siteSettingsService";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#062625]";

export default function Hero() {
  const lang = useSelector((state) => state.language.lang);
  const { hero } = translations[lang];
  const heroImageSrc = getHeroImage() || heroImg;

  return (
    <section
      id="hero"
      aria-label={hero.title}
      style={{ backgroundImage: `url("${heroImageSrc}")` }}
      className="relative flex min-h-[580px] items-end overflow-hidden bg-[#062625] bg-cover bg-[22%_center] bg-no-repeat pt-24 pb-24 sm:min-h-[640px] md:items-center md:bg-center md:pt-28 md:pb-32 lg:min-h-[700px]"
    >
      {/* Mobile-only bottom gradient so text stays readable over the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#062625]/90 via-[#062625]/45 to-transparent md:hidden"
      />

      {/* Very light bubbles keep the Hero tied to the sea theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        <span className="hero-bubble absolute bottom-24 left-[8%] h-2 w-2 rounded-full border border-[#FFF8EE]/45 sm:left-[12%] sm:h-3 sm:w-3" />
        <span className="hero-bubble-delayed absolute bottom-32 left-[18%] h-1.5 w-1.5 rounded-full border border-[#FF8A65]/50 sm:left-[24%] sm:h-2 sm:w-2" />
        <span className="hero-bubble-slow absolute bottom-20 right-[8%] h-3 w-3 rounded-full border border-[#FFF8EE]/35 sm:right-[14%] sm:h-4 sm:w-4" />
        <span className="hero-bubble-delayed absolute bottom-28 right-[22%] h-1.5 w-1.5 rounded-full border border-[#FF8A65]/40 sm:h-2 sm:w-2" />
      </div>

      {/* dir="ltr" keeps the text block anchored over the calm sea/sky on the left on desktop, leaving the food on the right uncovered */}
      <div
        dir="ltr"
        className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 md:flex md:justify-start"
      >
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="text-center md:w-[440px] md:text-start lg:w-[520px]"
        >
          <span className="hero-enter-tag inline-block rounded-full border border-[#FF8A65]/40 bg-[#062625]/60 px-4 py-1.5 text-xs font-bold tracking-wide text-[#FF8A65] backdrop-blur-sm sm:text-sm">
            {hero.eyebrow}
          </span>

          <h1 className="hero-enter-title mt-4 font-heading text-[clamp(4.25rem,11vw,8.5rem)] font-bold leading-[0.86] tracking-tight text-[#FFF4E6] drop-shadow-md dark:text-[#FFF4E6] md:text-[clamp(5.25rem,8vw,8.5rem)]">
            {hero.title}
          </h1>

          <p
            className={`hero-enter-text mt-5 max-w-xl text-base leading-relaxed text-[#FFF4E6]/90 drop-shadow dark:text-[#FFF4E6]/90 sm:text-lg ${
              lang === "en"
                ? "rounded-2xl bg-[#062625]/55 px-4 py-3 backdrop-blur-[2px] [text-shadow:0_1px_12px_#062625,0_1px_3px_#062625]"
                : ""
            }`}
          >
            {hero.subtitle}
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
              className={`rounded-full border border-[#FFF1E0]/60 bg-[#062625]/40 px-7 py-3 text-center text-sm font-bold text-[#FFF4E6] backdrop-blur-sm transition-colors hover:border-[#FF8A65] hover:text-[#FF8A65] dark:text-[#FFF4E6] sm:text-base ${focusRing}`}
            >
              {hero.secondaryCta}
            </Link>
          </div>
        </div>
      </div>

      {/* Two slowly drifting wave SVGs below the hero */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 overflow-hidden sm:h-20"
      >
        {/* Back wave */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="animate-wave-slower absolute bottom-0 left-0 h-full w-[200%] text-[#E8D8C3]/80 dark:text-[#1C4F4B]/80"
        >
          <path
            fill="currentColor"
            d="M0,56 C150,96 150,16 300,56 C450,96 450,16 600,56 C750,96 750,16 900,56 C1050,96 1050,16 1200,56 L1200,120 L0,120 Z"
          />
        </svg>

        {/* Front wave */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute bottom-0 left-0 h-12 w-[200%] text-[#FFF1E0] dark:text-[#0B3533] sm:h-16"
        >
          <path
            fill="currentColor"
            d="M0,64 C150,108 150,20 300,64 C450,108 450,20 600,64 C750,108 750,20 900,64 C1050,108 1050,20 1200,64 L1200,120 L0,120 Z"
          />
        </svg>
      </div>
    </section>
  );
}
