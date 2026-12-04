import { useSelector } from "react-redux";
import { FiClock, FiMapPin, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { translations } from "../data/translations";
import Reveal from "./Reveal";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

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
      className="bg-[#F7FAFF] py-16 transition-colors duration-300 dark:bg-[#050B24] sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal className="text-center">
          <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
            {visit.eyebrow}
          </p>
          <h2
            id="visit-heading"
            className="mt-2 font-heading text-4xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-5xl"
          >
            {visit.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
            {visit.subtitle}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Opening Hours */}
          <div className="rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA]/45 p-6 dark:border-[#1C2B55] dark:bg-[#0C1636]/45 sm:p-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9DAEE] bg-[#F7FAFF] text-xl text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8]">
              <FiClock aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {visit.hoursTitle}
            </h3>
            <p className="mt-2 text-base font-medium text-[#000438] dark:text-[#EAF2FF]">
              {visit.hoursPrimary}
            </p>
            <p className="mt-1.5 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {visit.hoursNote}
            </p>
          </div>

          {/* Location & Phone */}
          <div className="rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA]/45 p-6 dark:border-[#1C2B55] dark:bg-[#0C1636]/45 sm:p-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9DAEE] bg-[#F7FAFF] text-xl text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8]">
              <FiMapPin aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {visit.locationTitle}
            </h3>
            <p className="mt-2 text-base font-medium text-[#000438] dark:text-[#EAF2FF]">
              {visit.locationPrimary}
            </p>
            <p className="mt-1.5 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {visit.locationNote}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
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
            className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#6BC7F8] px-8 py-4 text-base font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF] sm:w-auto ${focusRing}`}
          >
            <FaWhatsapp aria-hidden="true" className="text-xl" />
            <span>{visit.bookingCta}</span>
          </a>
          <p className="mt-3 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
            {visit.bookingNote}
          </p>
        </div>
      </div>
    </section>
  );
}
