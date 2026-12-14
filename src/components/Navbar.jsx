import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FiGlobe, FiMenu, FiMoon, FiShoppingCart, FiSun, FiX } from "react-icons/fi";
import { toggleTheme } from "../store/themeSlice";
import { toggleLanguage } from "../store/languageSlice";
import { selectCartCount } from "../store/cartSlice";
import { translations } from "../data/translations";
import logoFull from "../assets/mawga-logo.png";

const navItems = [
  { id: "home", to: "/", end: true },
  { id: "menu", to: "/menu" },
  { id: "about", to: "/about" },
  { id: "gallery", to: "/gallery" },
  { id: "reservation", to: "/reservation" },
  { id: "contact", to: "/contact" },
  { id: "orderTracking", to: "/order-tracking" },
];

export default function Navbar() {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.theme.mode);
  const lang = useSelector((state) => state.language.lang);
  const cartCount = useSelector(selectCartCount);
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const copy = translations[lang];
  const isHome = pathname === "/";
  const transparentOverHero = isHome && !scrolled && !mobileOpen;

  const headerBg = transparentOverHero
    ? "border-transparent bg-gradient-to-b from-[#041817]/65 to-transparent"
    : scrolled || mobileOpen
      ? "border-[#E8D8C3] bg-[#FFF8EE]/95 shadow-sm backdrop-blur dark:border-[#123B38] dark:bg-[#041817]/95"
      : "border-[#E8D8C3] bg-[#FFF8EE] dark:border-[#123B38] dark:bg-[#041817]";

  const focusRing = transparentOverHero
    ? "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#041817]"
    : "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#041817]";

  const desktopLinkClass = ({ isActive }) => {
    const base = `nav-underline whitespace-nowrap rounded-md px-1.5 py-1 text-sm font-medium transition-colors lg:text-base ${focusRing}`;
    if (transparentOverHero) {
      if (mode === "dark") {
        return `${base} ${
          isActive
            ? "font-bold text-[#FF8A65]"
            : "text-[#FFF4E6]/90 hover:text-[#FF8A65]"
        }`;
      }
      return `${base} ${
        isActive
          ? "font-bold text-[#F2704F]"
          : "text-[#0F766E] hover:text-[#F2704F]"
      }`;
    }
    return `${base} ${
      isActive
        ? "font-bold text-[#F2704F] underline decoration-2 underline-offset-8 dark:text-[#2DD4BF]"
        : "text-[#0F766E] hover:text-[#F2704F] dark:text-[#B9D2CC] dark:hover:text-[#2DD4BF]"
    }`;
  };

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${focusRing} ${
      isActive
        ? "bg-[#FFF1E0] font-bold text-[#F2704F] dark:bg-[#072A28] dark:text-[#2DD4BF]"
        : "text-[#073B3A] hover:bg-[#FFF1E0] hover:text-[#0F766E] dark:text-[#FFF4E6] dark:hover:bg-[#072A28] dark:hover:text-[#2DD4BF]"
    }`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${headerBg}`}>
      <nav
        aria-label={copy.brand}
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className={`flex shrink-0 items-center gap-2 rounded-md px-1 font-heading text-2xl font-bold tracking-wide transition-colors sm:text-3xl ${
            transparentOverHero
              ? "text-[#FFF4E6] hover:text-[#FF8A65]"
              : "text-[#0F766E] hover:text-[#073B3A] dark:text-[#2DD4BF] dark:hover:text-[#FFF4E6]"
          } ${focusRing}`}
        >
          <img
            src={logoFull}
            alt="Mawga"
            className="h-12 w-auto shrink-0 object-contain sm:h-14"
          />
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-4 md:flex lg:gap-7">
          {navItems.map((item) => (
            <li key={item.id}>
              <NavLink to={item.to} end={item.end} className={desktopLinkClass}>
                {copy.nav[item.id]}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Language, theme, and mobile menu controls */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/cart"
            onClick={() => setMobileOpen(false)}
            aria-label={copy.nav.cart}
            title={copy.nav.cart}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border text-lg transition-colors ${
              transparentOverHero
                ? "border-[#FFF1E0]/35 bg-[#041817]/40 text-[#FFF4E6] backdrop-blur-sm hover:border-[#FF8A65] hover:text-[#FF8A65]"
                : "border-[#E8D8C3] bg-[#FFF1E0]/60 text-[#0F766E] hover:border-[#0F766E] hover:bg-[#FFF1E0] dark:border-[#123B38] dark:bg-[#072A28]/70 dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#072A28]"
            } ${focusRing}`}
          >
            <FiShoppingCart aria-hidden="true" />
            {cartCount > 0 && (
              <span key={cartCount} className="cart-badge-pop absolute -end-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#F2704F] px-1 text-[10px] font-bold leading-none text-white dark:bg-[#FFAB91] dark:text-[#073B3A]">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => dispatch(toggleLanguage())}
            aria-label={copy.nav.switchLang}
            title={copy.nav.switchLang}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-bold transition-colors ${
              transparentOverHero
                ? "border-[#FFF1E0]/35 bg-[#041817]/40 text-[#FFF4E6] backdrop-blur-sm hover:border-[#FF8A65] hover:text-[#FF8A65]"
                : "border-[#E8D8C3] bg-[#FFF1E0]/60 text-[#073B3A] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:bg-[#072A28]/70 dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
            } ${focusRing}`}
          >
            <FiGlobe
              className={`text-base ${
                transparentOverHero ? "text-[#FF8A65]" : "text-[#0F766E] dark:text-[#2DD4BF]"
              }`}
            />
            <span>{copy.nav.langBadge}</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={mode === "light" ? copy.nav.switchToDark : copy.nav.switchToLight}
            title={mode === "light" ? copy.nav.switchToDark : copy.nav.switchToLight}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border text-lg transition-colors ${
              transparentOverHero
                ? "border-[#FFF1E0]/35 bg-[#041817]/40 text-[#FF8A65] backdrop-blur-sm hover:border-[#FF8A65] hover:bg-[#041817]/70"
                : "border-[#E8D8C3] bg-[#FFF1E0]/60 text-[#0F766E] hover:border-[#0F766E] hover:bg-[#FFF1E0] dark:border-[#123B38] dark:bg-[#072A28]/70 dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#072A28]"
            } ${focusRing}`}
          >
            {mode === "light" ? <FiMoon /> : <FiSun />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={copy.nav.toggleMenu}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border text-xl transition-colors md:hidden ${
              transparentOverHero
                ? "border-[#FFF1E0]/35 bg-[#041817]/40 text-[#FFF4E6] backdrop-blur-sm hover:border-[#FF8A65] hover:text-[#FF8A65]"
                : "border-[#E8D8C3] text-[#073B3A] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
            } ${focusRing}`}
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8D8C3] bg-[#FFF8EE] px-4 py-4 dark:border-[#123B38] dark:bg-[#041817] md:hidden">
          <ul className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={mobileLinkClass}
                >
                  {copy.nav[item.id]}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
