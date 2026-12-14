import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8EE] text-[#073B3A] transition-colors duration-300 dark:bg-[#041817] dark:text-[#FFF4E6]">
      <Navbar />
      <main className={isHome ? "flex-1" : "flex-1 pt-16"}>
        <div key={pathname} className="page-fade">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
