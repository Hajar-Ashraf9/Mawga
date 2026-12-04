import { useSelector } from "react-redux";
import { FiClock, FiMapPin, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { translations } from "../data/translations";
import terraceImg from "../assets/mawga-terrace.png";
import Reveal from "../components/Reveal";

export default function Contact() {
  const lang = useSelector((state) => state.language.lang);
  const copy = translations[lang];
  const contact = copy.contactPage;
  const visit = copy.visit;
  const whatsappHref = `https://wa.me/${visit.whatsappNumber}?text=${encodeURIComponent(
    visit.whatsappMessage
  )}`;
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    contact.mapQuery
  )}`;
  const cardClass =
    "card-lift animate-fade-up flex h-full min-h-[250px] flex-col rounded-2xl border border-[#C9DAEE] bg-[#F7FAFF] p-6 text-start shadow-[0_12px_30px_rgba(10,26,107,0.08)] dark:border-[#1C2B55] dark:bg-[#050B24] sm:p-7";
  const iconClass =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9DAEE] bg-[#E3EEFA] text-xl text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#0C1636] dark:text-[#6BC7F8]";
  const linkClass =
    "mt-auto self-start inline-flex min-h-11 items-center justify-center rounded-full bg-[#6BC7F8] px-5 py-2.5 text-center text-sm font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF]";

  return (
    <>
      <section className="relative flex min-h-[155px] items-center overflow-hidden bg-[#050B24] py-8 sm:min-h-[185px] sm:py-10">
        <img
          src={terraceImg}
          alt=""
          aria-hidden="true"
          className="animate-image-zoom absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[#050B24]/75" />
        <Reveal className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#6BC7F8]">
            {contact.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#EAF2FF] sm:text-5xl">
            {contact.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#EAF2FF]/90 sm:text-lg">
            {contact.subtitle}
          </p>
        </Reveal>
      </section>

      <section className="border-y border-[#C9DAEE] bg-[#F7FAFF] py-14 transition-colors duration-300 dark:border-[#1C2B55] dark:bg-[#050B24] sm:pt-28 sm:pb-20">
        <div className="mx-auto grid max-w-[1000px] gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <Reveal as="article" className={cardClass}>
            <span className={iconClass}><FiPhone aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">{contact.callTitle}</h2>
            <p className="mt-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">{contact.callSubtitle}</p>
            <a href={`tel:+${visit.whatsappNumber}`} className={linkClass} dir="ltr">{visit.phoneDisplay}</a>
          </Reveal>
          <Reveal as="article" delay={90} className={cardClass}>
            <span className={iconClass}><FaWhatsapp aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">{contact.whatsappTitle}</h2>
            <p className="mt-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">{contact.whatsappSubtitle}</p>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={linkClass}>{contact.whatsappCta}</a>
          </Reveal>
          <Reveal as="article" delay={180} className={cardClass}>
            <span className={iconClass}><FiMapPin aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">{contact.locationTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">{contact.locationSubtitle}</p>
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className={linkClass}>{contact.directionsCta}</a>
          </Reveal>
          <Reveal as="article" delay={270} className={cardClass}>
            <span className={iconClass}><FiClock aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">{contact.hoursTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">{contact.hoursSubtitle}</p>
            <p className="mt-4 text-sm font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">{visit.hoursNote}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
