import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import About from "./pages/About";
import Gallery from "./pages/Gallery";
import Reservation from "./pages/Reservation";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Cart from "./pages/Cart";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const mode = useSelector((state) => state.theme.mode);
  const lang = useSelector((state) => state.language.lang);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("dark", mode === "dark");
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";

    try {
      localStorage.setItem("mawga_theme", mode);
      localStorage.setItem("mawga_language", lang);
    } catch {
      // Ignore storage failures in restricted browser contexts
    }
  }, [mode, lang]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        {import.meta.env.DEV && (
          <>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<Admin />} />
            </Route>
          </>
        )}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/about" element={<About />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/AdminLogin" element={<AdminLogin/>} />
        </Route>
      </Routes>
    </>
  );
}
