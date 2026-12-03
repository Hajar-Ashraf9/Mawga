import { useSelector } from "react-redux";
import { translations } from "../data/translations";

export default function Menu() {
  const lang = useSelector((state) => state.language.lang);
  const { menu } = translations[lang];

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="bg-[#E3EEFA] py-16 transition-colors duration-300 dark:bg-[#0C1636] sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
            {menu.eyebrow}
          </p>
          <h2
            id="menu-heading"
            className="mt-2 font-heading text-4xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-5xl"
          >
            {menu.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
            {menu.subtitle}
          </p>
        </div>

        <ul className="mt-12 divide-y divide-[#C9DAEE] border-y border-[#C9DAEE] dark:divide-[#1C2B55] dark:border-[#1C2B55]">
          {menu.items.map((dish) => (
            <li key={dish.id} className="py-6 sm:py-7">
              <div className="flex items-baseline gap-3">
                <h3 className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl">
                  {dish.name}
                </h3>

                <span
                  aria-hidden="true"
                  className="min-w-[1.5rem] flex-1 border-b-2 border-dotted border-[#C9DAEE] dark:border-[#1C2B55]"
                />

                <span className="shrink-0 font-heading text-lg font-bold text-[#1F6FB5] dark:text-[#6BC7F8] sm:text-xl">
                  {dish.price}
                </span>
              </div>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-base">
                {dish.description}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
          {menu.note}
        </p>
      </div>
    </section>
  );
}
