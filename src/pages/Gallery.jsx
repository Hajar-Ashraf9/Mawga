import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { FiX } from "react-icons/fi";
import seafoodImg from "../assets/mawga-seafood.png";
import terraceImg from "../assets/mawga-terrace.png";
import seabreamImg from "../assets/gallery-seabream.jpg";
import shrimpImg from "../assets/gallery-shrimp.jpg";
import interiorImg from "../assets/gallery-interior.jpg";
import soupImg from "../assets/gallery-soup.jpg";
import { translations } from "../data/translations";
import Reveal from "../components/Reveal";

const galleryImages = {
  spread: seafoodImg,
  seabream: seabreamImg,
  shrimp: shrimpImg,
  interior: interiorImg,
  soup: soupImg,
  terrace: terraceImg,
};

const focusRingPage =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

const focusRingGrid =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E3EEFA] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#0C1636]";

export default function Gallery() {
  const lang = useSelector((state) => state.language.lang);
  const { galleryPage } = translations[lang];
  const [filter, setFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem]);

  const visibleItems =
    filter === "all"
      ? galleryPage.items
      : galleryPage.items.filter((item) => item.category === filter);

  const filterKeys = ["all", "dishes", "place"];

  return (
    <>
      {/* Page Header & Filter Tabs */}
      <section className="bg-[#F7FAFF] pt-14 pb-10 transition-colors duration-300 dark:bg-[#050B24] sm:pt-20 sm:pb-12">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
            {galleryPage.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-5xl">
            {galleryPage.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-lg">
            {galleryPage.subtitle}
          </p>

          <div
            role="group"
            aria-label={galleryPage.title}
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {filterKeys.map((key) => {
              const selected = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={selected}
                  className={`rounded-full border px-5 py-2 text-sm font-bold transition-colors ${focusRingPage} ${
                    selected
                      ? "border-[#1F6FB5] bg-[#6BC7F8] text-[#000438] dark:border-[#6BC7F8] dark:bg-[#6BC7F8] dark:text-[#000438]"
                      : "border-[#C9DAEE] bg-[#E3EEFA]/60 text-[#000438] hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#0C1636]/60 dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8]"
                  }`}
                >
                  {galleryPage.filters[key]}
                </button>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* Responsive Photo Grid */}
      <section className="border-t border-[#C9DAEE] bg-[#E3EEFA] py-14 transition-colors duration-300 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item, index) => (
              <Reveal as="figure"
                key={item.id}
                delay={(index % 3) * 90}
                className="overflow-hidden rounded-2xl border border-[#C9DAEE] bg-[#F7FAFF] transition-colors dark:border-[#1C2B55] dark:bg-[#050B24]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`block w-full text-start ${focusRingGrid}`}
                >
                  <div className="overflow-hidden">
                    <img
                      src={galleryImages[item.id]}
                      alt={item.title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <figcaption className="p-5">
                    <h2 className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
                      {item.caption}
                    </p>
                  </figcaption>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Preview Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B24]/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-[#C9DAEE] bg-[#F7FAFF] shadow-2xl dark:border-[#1C2B55] dark:bg-[#050B24]"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label={galleryPage.closePreview}
              className={`absolute end-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9DAEE] bg-[#F7FAFF]/90 text-xl text-[#000438] transition-colors hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#050B24]/90 dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8] ${focusRingPage}`}
            >
              <FiX aria-hidden="true" />
            </button>

            <img
              src={galleryImages[selectedItem.id]}
              alt={selectedItem.title}
              className="max-h-[70vh] w-full object-cover"
            />
            <div className="p-5 sm:p-6">
              <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
                {selectedItem.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6] sm:text-base">
                {selectedItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
