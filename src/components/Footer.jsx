import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { translations } from "../data/translations";
import logoFull from "../assets/mawga-logo.png";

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
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF1E0] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#072A28]";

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
        ? "font-bold text-[#0F766E] dark:text-[#2DD4BF]"
        : "font-medium text-[#5C7A76] hover:text-[#0F766E] dark:text-[#B9D2CC] dark:hover:text-[#2DD4BF]"
    }`;

  const socialBtnClass = `inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8D8C3] bg-[#FFF8EE] text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] ${focusRing}`;

  return (
    <footer className="border-t border-[#E8D8C3] bg-[#FFF1E0] transition-colors duration-300 dark:border-[#123B38] dark:bg-[#041817]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-8 sm:grid-cols-3 sm:gap-x-6 lg:gap-x-12">
          {/* Brand, Tagline & Social */}
          <div>
            <Link
              to="/"
              className={`inline-block rounded-md px-1 font-heading text-3xl font-bold text-[#073B3A] transition-colors hover:text-[#0F766E] dark:text-[#FFF4E6] dark:hover:text-[#2DD4BF] ${focusRing}`}
            >
              <img
                src={logoFull}
                alt={brand}
                className="block h-24 w-auto max-w-full object-contain"
              />
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
              {footer.tagline}
            </p>

            <div className="mt-4 flex items-center gap-3">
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

          {/* Route Links */}
          <div>
            <h3 className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {footer.linksTitle}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-1 lg:grid-cols-2">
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
            <h3 className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {footer.contactTitle}
            </h3>
            <p className="mt-3 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
              {visit.locationPrimary}
            </p>
            <p className="mt-1 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
              {visit.hoursPrimary}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E8D8C3] pt-6 text-center text-xs text-[#5C7A76] dark:border-[#123B38] dark:text-[#B9D2CC]">
          {footer.copyright}
        </div>
      </div>
    </footer>
  );
}
