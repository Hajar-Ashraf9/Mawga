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
    "card-lift animate-fade-up flex h-full min-h-[250px] flex-col rounded-2xl border border-[#E8D8C3] bg-[#FFF8EE] p-6 text-start shadow-[0_12px_30px_rgba(15,118,110,0.08)] dark:border-[#123B38] dark:bg-[#041817] sm:p-7";
  const iconClass =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D8C3] bg-[#FFF1E0] text-xl text-[#0F766E] dark:border-[#123B38] dark:bg-[#072A28] dark:text-[#2DD4BF]";
  const linkClass =
    "mt-auto self-start inline-flex min-h-11 items-center justify-center rounded-full bg-[#FF8A65] px-5 py-2.5 text-center text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF]";

  return (
    <>
      <section className="relative flex min-h-[155px] items-center overflow-hidden bg-[#041817] py-8 sm:min-h-[185px] sm:py-10">
        <img
          src={terraceImg}
          alt=""
          aria-hidden="true"
          className="animate-image-zoom absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[#041817]/75" />
        <Reveal className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#FF8A65]">
            {contact.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#FFF4E6] sm:text-5xl">
            {contact.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#FFF4E6]/90 sm:text-lg">
            {contact.subtitle}
          </p>
        </Reveal>
      </section>

      <section className="border-y border-[#E8D8C3] bg-[#FFF8EE] py-14 transition-colors duration-300 dark:border-[#123B38] dark:bg-[#041817] sm:pt-28 sm:pb-20">
        <div className="mx-auto grid max-w-[1000px] gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <Reveal as="article" className={cardClass}>
            <span className={iconClass}><FiPhone aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">{contact.callTitle}</h2>
            <p className="mt-2 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">{contact.callSubtitle}</p>
            <a href={`tel:+${visit.whatsappNumber}`} className={linkClass} dir="ltr">{visit.phoneDisplay}</a>
          </Reveal>
          <Reveal as="article" delay={90} className={cardClass}>
            <span className={iconClass}><FaWhatsapp aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">{contact.whatsappTitle}</h2>
            <p className="mt-2 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">{contact.whatsappSubtitle}</p>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={linkClass}>{contact.whatsappCta}</a>
          </Reveal>
          <Reveal as="article" delay={180} className={cardClass}>
            <span className={iconClass}><FiMapPin aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">{contact.locationTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">{contact.locationSubtitle}</p>
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className={linkClass}>{contact.directionsCta}</a>
          </Reveal>
          <Reveal as="article" delay={270} className={cardClass}>
            <span className={iconClass}><FiClock aria-hidden="true" /></span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">{contact.hoursTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">{contact.hoursSubtitle}</p>
            <p className="mt-4 text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">{visit.hoursNote}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
