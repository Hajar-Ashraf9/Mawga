import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FiGlobe, FiMenu, FiMoon, FiShoppingCart, FiSun, FiX } from "react-icons/fi";
import { toggleTheme } from "../store/themeSlice";
import { toggleLanguage } from "../store/languageSlice";
import { translations } from "../data/translations";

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
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((count, item) => count + item.qty, 0)
  );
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
    ? "border-transparent bg-gradient-to-b from-[#050B24]/65 to-transparent"
    : scrolled || mobileOpen
      ? "border-[#C9DAEE] bg-[#F7FAFF]/95 shadow-sm backdrop-blur dark:border-[#1C2B55] dark:bg-[#050B24]/95"
      : "border-[#C9DAEE] bg-[#F7FAFF] dark:border-[#1C2B55] dark:bg-[#050B24]";

  const focusRing = transparentOverHero
    ? "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6BC7F8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050B24]"
    : "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

  const desktopLinkClass = ({ isActive }) => {
    const base = `whitespace-nowrap rounded-md px-1.5 py-1 text-sm font-medium transition-colors lg:text-base ${focusRing}`;
    if (transparentOverHero) {
      return `${base} ${
        isActive
          ? "font-bold text-[#6BC7F8]"
          : "text-[#EAF2FF]/90 hover:text-[#6BC7F8]"
      }`;
    }
    return `${base} ${
      isActive
        ? "font-bold text-[#1F6FB5] underline decoration-2 underline-offset-8 dark:text-[#6BC7F8]"
        : "text-[#4A5F85] hover:text-[#1F6FB5] dark:text-[#A5B5D6] dark:hover:text-[#6BC7F8]"
    }`;
  };

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${focusRing} ${
      isActive
        ? "bg-[#E3EEFA] font-bold text-[#1F6FB5] dark:bg-[#0C1636] dark:text-[#6BC7F8]"
        : "text-[#000438] hover:bg-[#E3EEFA] hover:text-[#1F6FB5] dark:text-[#EAF2FF] dark:hover:bg-[#0C1636] dark:hover:text-[#6BC7F8]"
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
          className={`shrink-0 rounded-md px-1 font-heading text-2xl font-bold tracking-wide transition-colors sm:text-3xl ${
            transparentOverHero
              ? "text-[#EAF2FF] hover:text-[#6BC7F8]"
              : "text-[#1F6FB5] hover:text-[#000438] dark:text-[#6BC7F8] dark:hover:text-[#EAF2FF]"
          } ${focusRing}`}
        >
          {copy.brand}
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
                ? "border-[#E3EEFA]/35 bg-[#050B24]/40 text-[#EAF2FF] backdrop-blur-sm hover:border-[#6BC7F8] hover:text-[#6BC7F8]"
                : "border-[#C9DAEE] bg-[#E3EEFA]/60 text-[#1F6FB5] hover:border-[#1F6FB5] hover:bg-[#E3EEFA] dark:border-[#1C2B55] dark:bg-[#0C1636]/70 dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#0C1636]"
            } ${focusRing}`}
          >
            <FiShoppingCart aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -end-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#F2704F] px-1 text-[10px] font-bold leading-none text-white dark:bg-[#F2704F] dark:text-white">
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
                ? "border-[#E3EEFA]/35 bg-[#050B24]/40 text-[#EAF2FF] backdrop-blur-sm hover:border-[#6BC7F8] hover:text-[#6BC7F8]"
                : "border-[#C9DAEE] bg-[#E3EEFA]/60 text-[#000438] hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#0C1636]/70 dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8]"
            } ${focusRing}`}
          >
            <FiGlobe
              className={`text-base ${
                transparentOverHero ? "text-[#6BC7F8]" : "text-[#1F6FB5] dark:text-[#6BC7F8]"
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
                ? "border-[#E3EEFA]/35 bg-[#050B24]/40 text-[#6BC7F8] backdrop-blur-sm hover:border-[#6BC7F8] hover:bg-[#050B24]/70"
                : "border-[#C9DAEE] bg-[#E3EEFA]/60 text-[#1F6FB5] hover:border-[#1F6FB5] hover:bg-[#E3EEFA] dark:border-[#1C2B55] dark:bg-[#0C1636]/70 dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#0C1636]"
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
                ? "border-[#E3EEFA]/35 bg-[#050B24]/40 text-[#EAF2FF] backdrop-blur-sm hover:border-[#6BC7F8] hover:text-[#6BC7F8]"
                : "border-[#C9DAEE] text-[#000438] hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8]"
            } ${focusRing}`}
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#C9DAEE] bg-[#F7FAFF] px-4 py-4 dark:border-[#1C2B55] dark:bg-[#050B24] md:hidden">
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
