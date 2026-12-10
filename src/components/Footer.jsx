import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { translations } from "../data/translations";

const footerLinks = [
  { id: "home", to: "/", end: true },
  { id: "menu", to: "/menu" },
  { id: "about", to: "/about" },
  { id: "gallery", to: "/gallery" },
  { id: "reservation", to: "/reservation" },
  { id: "contact", to: "/contact" },
  { id: "orderTracking", to: "/order-tracking" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E3EEFA] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#0C1636]";

export default function Footer() {
  const lang = useSelector((state) => state.language.lang);
  const copy = translations[lang];
  const { brand, nav, visit, footer } = copy;

  const whatsappHref = `https://wa.me/${visit.whatsappNumber}?text=${encodeURIComponent(
    visit.whatsappMessage
  )}`;

  const linkClass = ({ isActive }) =>
    `inline-block rounded-md px-1 py-0.5 text-sm transition-colors ${focusRing} ${
      isActive
        ? "font-bold text-[#1F6FB5] dark:text-[#6BC7F8]"
        : "font-medium text-[#4A5F85] hover:text-[#1F6FB5] dark:text-[#A5B5D6] dark:hover:text-[#6BC7F8]"
    }`;

  const socialBtnClass = `inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9DAEE] bg-[#F7FAFF] text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`;

  return (
    <footer className="border-t border-[#C9DAEE] bg-[#E3EEFA] transition-colors duration-300 dark:border-[#1C2B55] dark:bg-[#0C1636]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand & Tagline */}
          <div>
            <Link
              to="/"
              className={`inline-block rounded-md px-1 font-heading text-3xl font-bold text-[#000438] transition-colors hover:text-[#1F6FB5] dark:text-[#EAF2FF] dark:hover:text-[#6BC7F8] ${focusRing}`}
            >
              {brand}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
              {footer.tagline}
            </p>
          </div>

          {/* Route Links */}
          <div>
            <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
              {footer.linksTitle}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
              {footerLinks.map((item) => (
                <li key={item.id}>
                  <NavLink to={item.to} end={item.end} className={linkClass}>
                    {nav[item.id]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
              {footer.contactTitle}
            </h3>
            <p className="mt-3 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {visit.locationPrimary}
            </p>
            <p className="mt-1 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {visit.hoursPrimary}
            </p>

            <div className="mt-5 flex items-center gap-3">
              <Link
                to="/contact"
                aria-label={footer.instagramLabel}
                className={socialBtnClass}
              >
                <FaInstagram aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                aria-label={footer.facebookLabel}
                className={socialBtnClass}
              >
                <FaFacebookF aria-hidden="true" />
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={footer.whatsappLabel}
                className={socialBtnClass}
              >
                <FaWhatsapp aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#C9DAEE] pt-6 text-center text-xs text-[#4A5F85] dark:border-[#1C2B55] dark:text-[#A5B5D6]">
          {footer.copyright}
        </div>
      </div>
    </footer>
  );
}
