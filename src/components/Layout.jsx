import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#000438] transition-colors duration-300 dark:bg-[#050B24] dark:text-[#EAF2FF]">
      <Navbar />
      <main className={isHome ? "flex-1" : "flex-1 pt-16"}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
