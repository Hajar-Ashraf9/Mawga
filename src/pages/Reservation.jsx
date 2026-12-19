import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { FiCalendar, FiCheckCircle, FiClock, FiUsers } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { translations } from "../data/translations";
import VisitUs from "../components/VisitUs";
import terraceImg from "../assets/mawga-terrace.png";
import Reveal from "../components/Reveal";
import DishImage from "../components/DishImage";
import { getMenuItems } from "../services/menuService";

const RESERVATION_STORAGE_KEY = "mawga_reservation_confirmation";

export default function Reservation() {
  const lang = useSelector((state) => state.language.lang);
  const copy = translations[lang];
  const reservation = copy.reservationPage;
  const visit = copy.visit;
  const [searchParams, setSearchParams] = useSearchParams();

  const normalizeReservation = (data = {}) => ({
    name: String(data.name ?? ""),
    phone: String(data.phone ?? ""),
    date: String(data.date ?? ""),
    time: String(data.time ?? ""),
    guests: String(data.guests ?? "") || "2",
    occasion: String(data.occasion ?? "") || reservation.occasionOptions[0],
    notes: String(data.notes ?? ""),
  });

  const hasReservationDetails = (data) =>
    Boolean(data?.name && data?.phone && data?.date && data?.time);

  // Restore a saved confirmation (URL parameters first, then browser
  // storage) on the first render, so it stays visible after a refresh.
  const [confirmation, setConfirmation] = useState(() => {
    const fromUrl = normalizeReservation({
      name: searchParams.get("name") || "",
      phone: searchParams.get("phone") || "",
      date: searchParams.get("date") || "",
      time: searchParams.get("time") || "",
      guests: searchParams.get("guests") || "2",
      occasion: searchParams.get("occasion") || "",
      notes: searchParams.get("notes") || "",
    });
    if (hasReservationDetails(fromUrl)) return fromUrl;

    try {
      const raw = localStorage.getItem(RESERVATION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const stored = normalizeReservation(parsed);
          if (hasReservationDetails(stored)) return stored;
        }
      }
    } catch {
      return null;
    }
    return null;
  });

  const [form, setForm] = useState(
    () =>
      confirmation ?? {
        name: "",
        phone: "",
        date: "",
        time: "",
        guests: "2",
        occasion: reservation.occasionOptions[0],
        notes: "",
      }
  );
  const [featuredDishes, setFeaturedDishes] = useState([]);

  useEffect(() => {
    let active = true;
    getMenuItems()
      .then((items) => {
        if (active) {
          setFeaturedDishes(items.filter((item) => item.available).slice(0, 3));
        }
      })
      .catch(() => {
        // Ignore menu load failures; confirmation details still render.
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const buildWhatsAppHref = (data) => {
    const guestLabel =
      data.guests === "1" ? reservation.guestLabel : reservation.guestsLabelSuffix;
    const message = [
      reservation.whatsappPrefix,
      "",
      `${reservation.messageName}: ${data.name}`,
      `${reservation.messagePhone}: ${data.phone}`,
      `${reservation.messageDate}: ${data.date}`,
      `${reservation.messageTime}: ${data.time}`,
      `${reservation.messageGuests}: ${data.guests} ${guestLabel}`,
      `${reservation.messageOccasion}: ${data.occasion}`,
      data.notes ? `${reservation.messageNotes}: ${data.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${visit.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const submitReservation = (event) => {
    event.preventDefault();

    const confirmationData = { ...form };
    setConfirmation(confirmationData);

    try {
      localStorage.setItem(
        RESERVATION_STORAGE_KEY,
        JSON.stringify(confirmationData)
      );
    } catch {
      // Ignore storage failures; the URL parameters below still persist it.
    }

    const params = new URLSearchParams();
    params.set("name", form.name);
    params.set("phone", form.phone);
    params.set("date", form.date);
    params.set("time", form.time);
    params.set("guests", form.guests);
    params.set("occasion", form.occasion);
    if (form.notes) params.set("notes", form.notes);
    params.set("confirmed", "true");
    setSearchParams(params, { replace: true });
  };

  const startNewReservation = () => {
    setConfirmation(null);
    setForm({
      name: "",
      phone: "",
      date: "",
      time: "",
      guests: "2",
      occasion: reservation.occasionOptions[0],
      notes: "",
    });
    try {
      localStorage.removeItem(RESERVATION_STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
    setSearchParams({}, { replace: true });
  };

  const confirmationGuestLabel =
    confirmation?.guests === "1"
      ? reservation.guestLabel
      : reservation.guestsLabelSuffix;
  const confirmationRows = confirmation
    ? [
        { label: reservation.nameLabel, value: confirmation.name },
        { label: reservation.phoneLabel, value: confirmation.phone, ltr: true },
        { label: reservation.dateLabel, value: confirmation.date, ltr: true },
        { label: reservation.timeLabel, value: confirmation.time, ltr: true },
        {
          label: reservation.guestsLabel,
          value: `${confirmation.guests} ${confirmationGuestLabel}`,
        },
        { label: reservation.occasionLabel, value: confirmation.occasion },
        ...(confirmation.notes
          ? [{ label: reservation.notesLabel, value: confirmation.notes }]
          : []),
      ]
    : [];

  return (
    <>
      <section className="relative overflow-hidden bg-[#041817] pt-14 pb-12 text-white sm:pt-20 sm:pb-16">
        <img
          src={terraceImg}
          alt=""
          aria-hidden="true"
          className="animate-image-zoom absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[#041817]/75" />
        <Reveal className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#FF8A65]">
            {reservation.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#FFF4E6] sm:text-5xl">
            {reservation.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#FFF4E6]/90 sm:text-lg">
            {reservation.subtitle}
          </p>
        </Reveal>
      </section>

      <section className="border-y border-[#E8D8C3] bg-[#FFF1E0] py-14 transition-colors duration-300 dark:border-[#123B38] dark:bg-[#072A28] sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_280px]">
          {confirmation ? (
            <Reveal
              as="section"
              className="animate-fade-up card-hover-lift rounded-3xl border border-[#E8D8C3] bg-[#FFF8EE] p-5 shadow-sm dark:border-[#123B38] dark:bg-[#041817] sm:p-8"
            >
              <div role="status" aria-live="polite" className="text-center">
                <FiCheckCircle
                  aria-hidden="true"
                  className="mx-auto text-5xl text-[#0F766E] dark:text-[#2DD4BF]"
                />
                <h2 className="mt-4 font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-3xl">
                  {reservation.confirmationTitle}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-base">
                  {reservation.confirmationMessage}
                </p>
                <dl className="mx-auto mt-6 grid max-w-md gap-3 text-start sm:grid-cols-2">
                  {confirmationRows.map((row) => (
                    <div
                      key={row.label}
                      className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 dark:border-[#123B38] dark:bg-[#072A28]"
                    >
                      <dt className="text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                        {row.label}
                      </dt>
                      <dd
                        dir={row.ltr ? "ltr" : undefined}
                        className="mt-1 font-semibold text-[#073B3A] dark:text-[#FFF4E6]"
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {featuredDishes.length > 0 && (
                  <div className="mx-auto mt-6 max-w-lg text-start">
                    <h3 className="text-center font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {reservation.featuredDishesTitle}
                    </h3>
                    <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                      {featuredDishes.map((dish) => {
                        const dishName = lang === "ar" ? dish.nameAr : dish.nameEn;
                        return (
                          <li
                            key={dish.id}
                            className="overflow-hidden rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] dark:border-[#123B38] dark:bg-[#072A28]"
                          >
                            <DishImage
                              dish={dish}
                              alt={dishName}
                              width={160}
                              height={112}
                              className="h-36 w-full object-cover sm:h-28"
                            />
                            <div className="p-2.5 text-center">
                              <p className="truncate font-heading text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                                {dishName}
                              </p>
                              <p className="mt-0.5 text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                                {lang === "ar" ? `${dish.price} ج.م` : `${dish.price} EGP`}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <a
                    href={buildWhatsAppHref(confirmation)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF8A65] px-7 py-3.5 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] sm:w-auto"
                  >
                    <FaWhatsapp aria-hidden="true" className="text-xl" />
                    <span>{reservation.whatsappCta}</span>
                  </a>
                  <button
                    type="button"
                    onClick={startNewReservation}
                    className="w-full rounded-full border border-[#E8D8C3] bg-[#FFF1E0] px-7 py-3.5 text-base font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FFF1E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:border-[#123B38] dark:bg-[#072A28] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] sm:w-auto"
                  >
                    {reservation.newReservation}
                  </button>
                </div>
              </div>
            </Reveal>
          ) : (
          <Reveal as="form"
            onSubmit={submitReservation}
            className="animate-fade-up card-hover-lift rounded-3xl border border-[#E8D8C3] bg-[#FFF8EE] p-5 shadow-sm dark:border-[#123B38] dark:bg-[#041817] sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {reservation.nameLabel}
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder={reservation.namePlaceholder}
                  required
                  className="mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC]"
                />
              </label>
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {reservation.phoneLabel}
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={updateField}
                  placeholder={reservation.phonePlaceholder}
                  required
                  className="mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC]"
                />
              </label>
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {reservation.dateLabel}
                <input
                  name="date"
                  type="date"
                  min={localToday}
                  value={form.date}
                  onChange={updateField}
                  required
                  className="mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28]"
                />
              </label>
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {reservation.timeLabel}
                <input
                  name="time"
                  type="time"
                  value={form.time}
                  onChange={updateField}
                  required
                  className="mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28]"
                />
              </label>
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {reservation.guestsLabel}
                <select
                  name="guests"
                  value={form.guests}
                  onChange={updateField}
                  className="mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28]"
                >
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {reservation.occasionLabel}
                <select
                  name="occasion"
                  value={form.occasion}
                  onChange={updateField}
                  className="mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28]"
                >
                  {reservation.occasionOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:col-span-2">
                {reservation.notesLabel}
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={updateField}
                  rows="4"
                  placeholder={reservation.notesPlaceholder}
                  className="mt-2 w-full resize-y rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="btn-shine mt-6 w-full rounded-full bg-[#FF8A65] px-8 py-4 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF]"
            >
              {reservation.submit}
            </button>
          </Reveal>
          )}

          <aside className="rounded-3xl border border-[#E8D8C3] bg-[#FFF8EE] p-6 dark:border-[#123B38] dark:bg-[#041817]">
            <h2 className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {reservation.quickTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
              {reservation.quickSubtitle}
            </p>
            <ul className="mt-6 space-y-4 text-sm text-[#073B3A] dark:text-[#FFF4E6]">
              <li className="flex items-center gap-3"><FiCalendar className="text-[#0F766E] dark:text-[#2DD4BF]" />{visit.hoursPrimary}</li>
              <li className="flex items-center gap-3"><FiClock className="text-[#0F766E] dark:text-[#2DD4BF]" />{visit.hoursNote}</li>
              <li className="flex items-center gap-3"><FiUsers className="text-[#0F766E] dark:text-[#2DD4BF]" />{visit.locationPrimary}</li>
            </ul>
            <p className="mt-6 border-t border-[#E8D8C3] pt-5 text-xs leading-relaxed text-[#5C7A76] dark:border-[#123B38] dark:text-[#B9D2CC]">
              {reservation.disclaimer}
            </p>
          </aside>
        </div>
      </section>
      <VisitUs />
    </>
  );
}
