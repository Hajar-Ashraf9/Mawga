import { useSelector } from "react-redux";
import { translations } from "../data/translations";

export default function NotFound() {
  const lang = useSelector((state) => state.language.lang);

  return (
    <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-heading text-4xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-5xl">
        {translations[lang].pages.notFound}
      </h1>
    </section>
  );
}
