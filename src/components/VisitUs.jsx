import { useSelector } from "react-redux";
import { FiClock, FiMapPin, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { translations } from "../data/translations";
import Reveal from "./Reveal";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#041817]";

export default function VisitUs() {
  const lang = useSelector((state) => state.language.lang);
  const { visit } = translations[lang];

  const whatsappHref = `https://wa.me/${visit.whatsappNumber}?text=${encodeURIComponent(
    visit.whatsappMessage
  )}`;

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="bg-[#FFF8EE] py-16 transition-colors duration-300 dark:bg-[#041817] sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal className="text-center">
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {visit.eyebrow}
          </p>
          <h2
            id="visit-heading"
            className="mt-2 font-heading text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-5xl"
          >
            {visit.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-lg">
            {visit.subtitle}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Opening Hours */}
          <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/45 p-6 dark:border-[#123B38] dark:bg-[#072A28]/45 sm:p-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D8C3] bg-[#FFF8EE] text-xl text-[#0F766E] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF]">
              <FiClock aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {visit.hoursTitle}
            </h3>
            <p className="mt-2 text-base font-medium text-[#073B3A] dark:text-[#FFF4E6]">
              {visit.hoursPrimary}
            </p>
            <p className="mt-1.5 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
              {visit.hoursNote}
            </p>
          </div>

          {/* Location & Phone */}
          <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/45 p-6 dark:border-[#123B38] dark:bg-[#072A28]/45 sm:p-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D8C3] bg-[#FFF8EE] text-xl text-[#0F766E] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF]">
              <FiMapPin aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {visit.locationTitle}
            </h3>
            <p className="mt-2 text-base font-medium text-[#073B3A] dark:text-[#FFF4E6]">
              {visit.locationPrimary}
            </p>
            <p className="mt-1.5 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
              {visit.locationNote}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
              <FiPhone aria-hidden="true" />
              <span className="sr-only">{visit.phoneLabel}: </span>
              <span dir="ltr">{visit.phoneDisplay}</span>
            </p>
          </div>
        </div>

        {/* WhatsApp Booking CTA */}
        <div className="mt-10 flex flex-col items-center text-center">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#FF8A65] px-8 py-4 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] sm:w-auto ${focusRing}`}
          >
            <FaWhatsapp aria-hidden="true" className="text-xl" />
            <span>{visit.bookingCta}</span>
          </a>
          <p className="mt-3 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
            {visit.bookingNote}
          </p>
        </div>
      </div>
    </section>
  );
}
