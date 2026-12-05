import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  FiCheck,
  FiClock,
  FiPackage,
  FiSearch,
  FiTruck,
  FiUpload,
  FiXCircle,
} from "react-icons/fi";
import { translations } from "../data/translations";
import {
  findOrderByNumberAndPhone,
  formatOrderNumber,
  updateOrderPaymentProof,
} from "../services/orderService";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1CA7C1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-offset-[#050B24]";

const orderSteps = [
  { key: "new", icon: FiPackage },
  { key: "preparing", icon: FiClock },
  { key: "delivered", icon: FiTruck },
];

export default function OrderTracking() {
  const lang = useSelector((state) => state.language.lang);
  const copy = translations[lang].orderTracking;
  const cartCopy = translations[lang].cartPage;
  const [form, setForm] = useState({ orderNumber: "", phone: "" });
  const [order, setOrder] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedProof, setSelectedProof] = useState("");
  const [proofError, setProofError] = useState("");
  const [proofSuccess, setProofSuccess] = useState("");
  const [submittingProof, setSubmittingProof] = useState(false);
  const proofInputRef = useRef(null);

  const formatPrice = (amount) =>
    new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const formatDate = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return copy.unknownDate;
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-EG", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(date);
  };

  const searchOrder = async (event) => {
    event.preventDefault();
    setSearchError("");
    setProofError("");
    setProofSuccess("");
    setOrder(null);
    setSelectedProof("");

    if (!form.orderNumber.trim() || !form.phone.trim()) {
      setSearchError(copy.requiredError);
      return;
    }

    setSearching(true);
    try {
      const foundOrder = await findOrderByNumberAndPhone(
        form.orderNumber.trim(),
        form.phone.trim()
      );
      if (!foundOrder) {
        setSearchError(copy.notFound);
        return;
      }
      setOrder(foundOrder);
    } catch {
      setSearchError(copy.searchError);
    } finally {
      setSearching(false);
    }
  };

  const handleProofSelection = (event) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    setProofError("");
    setProofSuccess("");
    if (!file.type.startsWith("image/")) {
      setSelectedProof("");
      setProofError(copy.proofInvalidType);
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSelectedProof("");
      setProofError(copy.proofTooLarge);
      event.currentTarget.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setProofError(copy.proofReadError);
        return;
      }
      const image = new Image();
      image.onload = () => {
        try {
          const maxDimension = 1200;
          const scale = Math.min(
            1,
            maxDimension / Math.max(image.width, image.height)
          );
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Image preview is unavailable.");
          context.fillStyle = "#FFFFFF";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          setSelectedProof(canvas.toDataURL("image/jpeg", 0.82));
          setProofError("");
        } catch {
          setProofError(copy.proofReadError);
        }
      };
      image.onerror = () => setProofError(copy.proofReadError);
      image.src = reader.result;
    };
    reader.onerror = () => setProofError(copy.proofReadError);
    reader.readAsDataURL(file);
  };

  const removeSelectedProof = () => {
    setSelectedProof("");
    setProofError("");
    if (proofInputRef.current) proofInputRef.current.value = "";
  };

  const submitReplacementProof = async (event) => {
    event.preventDefault();
    setProofError("");
    setProofSuccess("");
    if (!selectedProof) {
      setProofError(copy.proofRequired);
      return;
    }

    setSubmittingProof(true);
    try {
      const updatedOrder = await updateOrderPaymentProof(order.id, selectedProof);
      setOrder(updatedOrder);
      setSelectedProof("");
      if (proofInputRef.current) proofInputRef.current.value = "";
      setProofSuccess(copy.proofSaveSuccess);
    } catch {
      setProofError(copy.proofSaveError);
    } finally {
      setSubmittingProof(false);
    }
  };

  const normalizedOrderStatus = order?.status || "new";
  const orderStatusIndex = orderSteps.findIndex(
    (step) => step.key === normalizedOrderStatus
  );
  const paymentStatus = order
    ? order.paymentStatus === "pending" && order.paymentMethod === "cash"
      ? "cash_on_delivery"
      : order.paymentStatus === "pending"
        ? "pending_verification"
        : order.paymentStatus ||
          (order.paymentMethod === "cash" ? "cash_on_delivery" : "pending_verification")
    : "";
  const paymentStatusText = {
    pending_verification: [copy.paymentPending, copy.paymentPendingDescription],
    verified: [copy.paymentVerified, copy.paymentVerifiedDescription],
    rejected: [copy.paymentRejected, copy.paymentRejectedDescription],
    cash_on_delivery: [copy.paymentCash, copy.paymentCashDescription],
  }[paymentStatus] || [copy.paymentPending, copy.paymentPendingDescription];
  const paymentMethodText =
    order?.paymentMethod === "cash"
      ? copy.paymentMethodCash
      : order?.paymentMethod === "visa"
        ? copy.paymentMethodCard
        : order?.paymentMethod === "wallet"
          ? copy.paymentMethodWallet
          : copy.paymentMethodUnknown;

  return (
    <main className="min-h-screen bg-[#F7FAFF] px-4 pb-16 pt-24 transition-colors duration-300 dark:bg-[#050B24] sm:px-6 sm:pt-28">
      <div className="mx-auto max-w-4xl">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-wide text-[#1CA7C1]">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#0B3C5D] dark:text-[#EAF2FF] sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
            {copy.description}
          </p>
        </header>

        <section className="mt-8 rounded-3xl border border-[#C9DAEE] bg-white p-5 shadow-sm dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
          <form onSubmit={searchOrder} className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-[#0B3C5D] dark:text-[#EAF2FF]">
              {copy.orderNumberLabel}
              <input
                type="text"
                value={form.orderNumber}
                onChange={(event) =>
                  setForm((current) => ({ ...current, orderNumber: event.target.value }))
                }
                placeholder={copy.orderNumberPlaceholder}
                autoComplete="off"
                dir="ltr"
                className={`mt-2 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-base font-normal text-[#0A1442] outline-none transition-colors placeholder:text-[#4A5F85] focus:border-[#1CA7C1] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#EAF2FF] ${focusRing}`}
              />
            </label>
            <label className="block text-sm font-bold text-[#0B3C5D] dark:text-[#EAF2FF]">
              {copy.phoneLabel}
              <input
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm((current) => ({ ...current, phone: event.target.value }))
                }
                placeholder={copy.phonePlaceholder}
                autoComplete="tel"
                dir="ltr"
                className={`mt-2 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-base font-normal text-[#0A1442] outline-none transition-colors placeholder:text-[#4A5F85] focus:border-[#1CA7C1] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#EAF2FF] ${focusRing}`}
              />
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={searching}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B3C5D] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1CA7C1] disabled:cursor-wait disabled:opacity-70 sm:w-auto ${focusRing}`}
              >
                <FiSearch aria-hidden="true" />
                {searching ? copy.searching : copy.searchButton}
              </button>
            </div>
          </form>
          {searchError && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 dark:bg-red-950/40 dark:text-red-200">
              {searchError}
            </p>
          )}
        </section>

        {order && (
          <section
            aria-labelledby="tracking-details-title"
            aria-live="polite"
            className="mt-8 space-y-5 motion-safe:animate-[fadeIn_350ms_ease-out]"
          >
            <article className="overflow-hidden rounded-3xl border border-[#C9DAEE] bg-white shadow-sm dark:border-[#1C2B55] dark:bg-[#0C1636]">
              <div className="flex flex-col gap-3 bg-[#0B3C5D] px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div>
                  <p className="text-sm font-semibold text-white/75">{copy.detailsTitle}</p>
                  <h2 id="tracking-details-title" className="mt-1 font-heading text-2xl font-bold">
                    {copy.orderNumber}{" "}
                    <span dir="ltr" className="inline-block text-[#F2E3C6]">
                      #{formatOrderNumber(order)}
                    </span>
                  </h2>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
                  {normalizedOrderStatus === "cancelled" ? (
                    <FiXCircle aria-hidden="true" />
                  ) : (
                    <FiPackage aria-hidden="true" />
                  )}
                  {normalizedOrderStatus === "cancelled"
                    ? copy.statusCancelled
                    : normalizedOrderStatus === "preparing"
                      ? copy.statusPreparing
                      : normalizedOrderStatus === "delivered"
                        ? copy.statusDelivered
                        : copy.statusNew}
                </span>
              </div>

              <div className="grid gap-4 border-b border-[#C9DAEE] p-5 dark:border-[#1C2B55] sm:grid-cols-2 sm:p-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#4A5F85] dark:text-[#A5B5D6]">
                    {copy.customerName}
                  </p>
                  <p className="mt-1 font-semibold text-[#0A1442] dark:text-[#EAF2FF]">
                    {order.customerName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#4A5F85] dark:text-[#A5B5D6]">
                    {copy.orderDate}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0A1442] dark:text-[#EAF2FF]">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-8">
                {normalizedOrderStatus === "cancelled" ? (
                  <div className="flex gap-3 rounded-2xl border border-[#F2E3C6] bg-[#F2E3C6]/50 p-4 text-[#0B3C5D] dark:border-[#7A6339] dark:bg-[#7A6339]/20 dark:text-[#F2E3C6]">
                    <FiXCircle className="mt-0.5 shrink-0 text-xl" aria-hidden="true" />
                    <div>
                      <h3 className="font-bold">{copy.statusCancelled}</h3>
                      <p className="mt-1 text-sm leading-relaxed">{copy.cancelledMessage}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0A1442] dark:text-[#EAF2FF]">
                      {copy.orderStatus}
                    </h3>
                    <ol className="relative mt-6 grid grid-cols-3 gap-1">
                      <div className="absolute inset-x-[16%] top-5 h-1 rounded-full bg-[#C9DAEE] dark:bg-[#1C2B55]" />
                      <div
                        className="absolute start-[16%] top-5 h-1 rounded-full bg-[#1CA7C1] transition-all duration-500"
                        style={{
                          width: `${Math.max(0, Math.min(orderStatusIndex, 2)) * 34}%`,
                        }}
                      />
                      {orderSteps.map((step, index) => {
                        const Icon = orderStatusIndex > index ? FiCheck : step.icon;
                        const complete = orderStatusIndex >= index;
                        const current = orderStatusIndex === index;
                        const label =
                          step.key === "new"
                            ? copy.statusNew
                            : step.key === "preparing"
                              ? copy.statusPreparing
                              : copy.statusDelivered;
                        return (
                          <li
                            key={step.key}
                            aria-current={current ? "step" : undefined}
                            className="relative z-10 flex min-w-0 flex-col items-center text-center"
                          >
                            <span
                              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                                complete
                                  ? "border-[#1CA7C1] bg-[#1CA7C1] text-white"
                                  : "border-[#C9DAEE] bg-white text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6]"
                              } ${current ? "motion-safe:animate-pulse ring-4 ring-[#1CA7C1]/20" : ""}`}
                            >
                              <Icon aria-hidden="true" />
                            </span>
                            <span className={`mt-2 text-xs font-bold sm:text-sm ${complete ? "text-[#0B3C5D] dark:text-[#6BC7F8]" : "text-[#4A5F85] dark:text-[#A5B5D6]"}`}>
                              {label}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </div>

              <div className="grid gap-6 border-t border-[#C9DAEE] bg-[#F7FAFF]/70 p-5 dark:border-[#1C2B55] dark:bg-[#050B24]/40 sm:grid-cols-[1.2fr_0.8fr] sm:p-8">
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#0A1442] dark:text-[#EAF2FF]">
                    {copy.itemsTitle}
                  </h3>
                  {Array.isArray(order.items) && order.items.length > 0 ? (
                    <ul className="mt-3 divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
                      {order.items.map((item, index) => (
                        <li key={`${item.id ?? item.name ?? "item"}-${index}`} className="flex items-start justify-between gap-3 py-3 text-sm">
                          <span className="min-w-0 text-[#4A5F85] dark:text-[#A5B5D6]">
                            {item.name || "—"} <span dir="ltr">× {item.qty}</span>
                          </span>
                          <span className="shrink-0 font-bold text-[#0B3C5D] dark:text-[#1CA7C1]">
                            {formatPrice((Number(item.price) || 0) * (Number(item.qty) || 0))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                      {copy.noItems}
                    </p>
                  )}
                  <p className="mt-4 flex items-center justify-between border-t border-[#C9DAEE] pt-4 font-heading text-lg font-bold text-[#0A1442] dark:border-[#1C2B55] dark:text-[#EAF2FF]">
                    <span>{copy.total}</span>
                    <span className="text-[#0B3C5D] dark:text-[#1CA7C1]">
                      {formatPrice(order.total)}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl border border-[#C9DAEE] bg-white p-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-5">
                  <dl className="space-y-4">
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wide text-[#4A5F85] dark:text-[#A5B5D6]">
                        {copy.paymentMethod}
                      </dt>
                      <dd className="mt-1 font-semibold text-[#0A1442] dark:text-[#EAF2FF]">
                        {paymentMethodText}
                        {order.paymentMethod === "wallet" && order.paymentProvider
                          ? ` · ${order.paymentProvider === "vodafone" ? cartCopy.paymentVodafone : order.paymentProvider === "etisalat" ? cartCopy.paymentEtisalat : order.paymentProvider === "orange" ? cartCopy.paymentOrange : ""}`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wide text-[#4A5F85] dark:text-[#A5B5D6]">
                        {copy.paymentStatus}
                      </dt>
                      <dd>
                        <span
                          className={`mt-1 inline-flex rounded-full px-3 py-1 text-sm font-bold ${
                            paymentStatus === "verified"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                              : paymentStatus === "rejected"
                                ? "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-200"
                                : "bg-[#F2E3C6] text-[#0B3C5D] dark:bg-[#7A6339]/40 dark:text-[#F2E3C6]"
                          }`}
                        >
                          {paymentStatusText[0]}
                        </span>
                        <p className="mt-2 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
                          {paymentStatusText[1]}
                        </p>
                      </dd>
                    </div>
                  </dl>

                  {paymentStatus === "rejected" && (
                    <form
                      onSubmit={submitReplacementProof}
                      className="mt-5 border-t border-[#C9DAEE] pt-5 dark:border-[#1C2B55]"
                    >
                      <h3 className="font-heading text-base font-bold text-[#0A1442] dark:text-[#EAF2FF]">
                        {copy.uploadTitle}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
                        {copy.uploadInstructions}
                      </p>
                      <label className="mt-4 block text-sm font-bold text-[#0A1442] dark:text-[#EAF2FF]">
                        {copy.uploadLabel}
                        <input
                          ref={proofInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleProofSelection}
                          className={`mt-2 block w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-[#1CA7C1] file:px-4 file:py-2 file:font-bold file:text-white dark:border-[#1C2B55] dark:bg-[#050B24] ${focusRing}`}
                        />
                      </label>
                      {selectedProof && (
                        <div className="mt-4">
                          <img
                            src={selectedProof}
                            alt={copy.uploadLabel}
                            className="max-h-56 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] object-contain dark:border-[#1C2B55] dark:bg-[#050B24]"
                          />
                          <button
                            type="button"
                            onClick={removeSelectedProof}
                            className={`mt-2 rounded-full border border-[#C9DAEE] px-4 py-2 text-sm font-bold text-[#0B3C5D] transition-colors hover:border-[#1CA7C1] hover:bg-[#1CA7C1]/10 dark:border-[#1C2B55] dark:text-[#EAF2FF] ${focusRing}`}
                          >
                            {copy.removeImage}
                          </button>
                        </div>
                      )}
                      {proofError && (
                        <p role="alert" className="mt-3 text-sm font-semibold text-red-700 dark:text-red-300">
                          {proofError}
                        </p>
                      )}
                      {proofSuccess && (
                        <p role="status" className="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                          {proofSuccess}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={submittingProof}
                        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B3C5D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1CA7C1] disabled:cursor-wait disabled:opacity-70 ${focusRing}`}
                      >
                        <FiUpload aria-hidden="true" />
                        {submittingProof ? copy.submittingProof : copy.submitProof}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </article>
          </section>
        )}
      </div>
    </main>
  );
}