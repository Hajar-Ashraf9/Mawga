import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiSearch,
  FiTruck,
  FiUpload,
  FiXCircle,
} from "react-icons/fi";
import { translations } from "../data/translations";
import OrderBreakdown from "../components/OrderBreakdown";
import {
  findOrderByNumber,
  findOrderByNumberAndPhone,
  formatOrderNumber,
  getCancelledPaymentState,
  getOrderBreakdown,
  getOrdersByName,
  getOrdersByPhone,
  normalizeOrderStatus,
  updateOrderPaymentProof,
} from "../services/orderService";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-offset-[#041817]";

const orderSteps = [
  { key: "new", icon: FiPackage },
  { key: "preparing", icon: FiClock },
  { key: "on_the_way", icon: FiTruck },
  { key: "delivered", icon: FiCheckCircle },
];

export default function OrderTracking() {
  const lang = useSelector((state) => state.language.lang);
  const copy = translations[lang].orderTracking;
  const cartCopy = translations[lang].cartPage;
  const [searchParams, setSearchParams] = useSearchParams();
  const getSearchValuesFromParams = (params) => ({
    orderNumber:
      params.get("orderNumber") ||
      params.get("order") ||
      params.get("number") ||
      params.get("id") ||
      "",
    phone: params.get("phone") || params.get("mobile") || params.get("tel") || "",
    name:
      params.get("name") ||
      params.get("customerName") ||
      params.get("customer") ||
      params.get("q") ||
      params.get("query") ||
      params.get("search") ||
      "",
  });
  const [form, setForm] = useState(() => getSearchValuesFromParams(searchParams));
  const [searchType, setSearchType] = useState(() => {
    const values = getSearchValuesFromParams(searchParams);
    if (values.orderNumber) return "orderNumber";
    if (values.phone) return "phone";
    if (values.name) return "name";
    return "orderNumber";
  });
  const [order, setOrder] = useState(null);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedProof, setSelectedProof] = useState("");
  const [proofError, setProofError] = useState("");
  const [proofSuccess, setProofSuccess] = useState("");
  const [submittingProof, setSubmittingProof] = useState(false);
  const proofInputRef = useRef(null);
  const lastSearchRef = useRef("");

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

  const statusLabels = {
    new: copy.statusNew,
    preparing: copy.statusPreparing,
    on_the_way: copy.statusOnTheWay,
    delivered: copy.statusDelivered,
    cancelled: copy.statusCancelled,
  };

  const matchesSelectedOrder = (candidate, selectedValue) => {
    const normalizedSelected = String(selectedValue ?? "")
      .trim()
      .replace(/^#/, "")
      .toLowerCase();
    return [candidate.orderNumber, candidate.id, formatOrderNumber(candidate)]
      .map((value) =>
        String(value ?? "")
          .trim()
          .replace(/^#/, "")
          .toLowerCase()
      )
      .includes(normalizedSelected);
  };

  const runSearch = async (values, selectedOrderNumber = "", searchMode = "") => {
    const orderNumber = values.orderNumber?.trim() ?? "";
    const phone = values.phone?.trim() ?? "";
    const name = values.name?.trim() ?? "";
    const mode =
      searchMode || (orderNumber ? "orderNumber" : phone ? "phone" : name ? "name" : "");

    setSearchError("");
    setProofError("");
    setProofSuccess("");
    setOrder(null);
    setResults([]);
    setSelectedProof("");

    if (
      !mode ||
      !(mode === "orderNumber" ? orderNumber : mode === "phone" ? phone : name)
    ) {
      setSearchError(copy.requiredError);
      return;
    }

    setSearching(true);
    try {
      let foundOrder = null;
      let foundResults = [];

      if (mode === "orderNumber") {
        foundOrder = phone
          ? await findOrderByNumberAndPhone(orderNumber, phone)
          : await findOrderByNumber(orderNumber);
        if (!foundOrder) {
          setSearchError(copy.notFound);
          return;
        }
      } else if (mode === "phone") {
        foundResults = await getOrdersByPhone(phone);
        if (name) {
          const normalizedName = name.toLowerCase();
          foundResults = foundResults.filter((candidate) =>
            String(candidate.customerName ?? "")
              .toLowerCase()
              .includes(normalizedName)
          );
        }
      } else {
        foundResults = await getOrdersByName(name);
      }

      if (mode !== "orderNumber") {
        if (foundResults.length === 0) {
          setSearchError(copy.notFound);
          return;
        }
        foundResults = [...foundResults].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setResults(foundResults);

        const selectedOrder = selectedOrderNumber
          ? foundResults.find((candidate) =>
              matchesSelectedOrder(candidate, selectedOrderNumber)
            )
          : null;
        foundOrder = selectedOrder || (foundResults.length === 1 ? foundResults[0] : null);
      }

      if (foundOrder) {
        setOrder(foundOrder);
      }
    } catch {
      setSearchError(copy.searchError);
    } finally {
      setSearching(false);
    }
  };

  const searchOrder = async (event) => {
    event.preventDefault();

    const values = {
      orderNumber: "",
      phone: "",
      name: "",
      [searchType]: form[searchType].trim(),
    };
    const params = new URLSearchParams();
    if (values.orderNumber) params.set("orderNumber", values.orderNumber);
    if (values.phone) params.set("phone", values.phone);
    if (values.name) params.set("name", values.name);

    lastSearchRef.current = params.toString();
    setSearchParams(params, { replace: true });
    await runSearch(values, "", searchType);
  };

  const handleSearchTypeChange = (event) => {
    setSearchType(event.target.value);
    setSearchError("");
    setResults([]);
    setOrder(null);
    setSelectedProof("");
    setProofError("");
    setProofSuccess("");
  };

  const selectOrder = (candidate) => {
    setOrder(candidate);
    setSelectedProof("");
    setProofError("");
    setProofSuccess("");
    setSearchError("");

    const params = new URLSearchParams(searchParams);
    params.set("selected", formatOrderNumber(candidate));
    lastSearchRef.current = params.toString();
    setSearchParams(params, { replace: true });
  };

  useEffect(() => {
    const queryString = searchParams.toString();
    if (!queryString || lastSearchRef.current === queryString) return undefined;

    const values = getSearchValuesFromParams(searchParams);
    const selectedOrderNumber =
      searchParams.get("selected") ||
      searchParams.get("selectedOrderNumber") ||
      searchParams.get("selectedOrder") ||
      "";

    if (values.orderNumber || values.phone || values.name) {
      const mode = values.orderNumber
        ? "orderNumber"
        : values.phone
          ? "phone"
          : "name";
      const timeoutId = setTimeout(() => {
        lastSearchRef.current = queryString;
        void runSearch(values, selectedOrderNumber, mode);
      }, 0);
      return () => clearTimeout(timeoutId);
    }
    return undefined;
    // runSearch reads the current translations/search helpers for this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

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

  const normalizedOrderStatus = normalizeOrderStatus(order?.status || "new");
  const rawOrderStatusIndex = orderSteps.findIndex(
    (step) => step.key === normalizedOrderStatus
  );
  const orderStatusIndex = rawOrderStatusIndex >= 0 ? rawOrderStatusIndex : 0;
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
  const cancelledPaymentText = {
    none: [copy.paymentCancelled, copy.paymentCancelledDescription],
    refund: [copy.paymentCancelledRefund, ""],
    verify: [copy.paymentCancelledVerify, ""],
  }[getCancelledPaymentState(order)];
  const displayedPaymentText =
    normalizedOrderStatus === "cancelled" ? cancelledPaymentText : paymentStatusText;
  const paymentMethodText =
    order?.paymentMethod === "cash"
      ? copy.paymentMethodCash
      : order?.paymentMethod === "visa"
        ? copy.paymentMethodCard
        : order?.paymentMethod === "wallet"
          ? copy.paymentMethodWallet
          : copy.paymentMethodUnknown;

  const searchTypeOptions = [
    { value: "orderNumber", label: copy.orderNumberLabel },
    { value: "phone", label: copy.phoneLabel },
    { value: "name", label: copy.nameLabel },
  ];
  const activeSearchField = {
    orderNumber: {
      label: copy.orderNumberLabel,
      placeholder: copy.orderNumberPlaceholder,
      type: "text",
      autoComplete: "off",
      dir: "ltr",
    },
    phone: {
      label: copy.phoneLabel,
      placeholder: copy.phonePlaceholder,
      type: "tel",
      autoComplete: "tel",
      dir: "ltr",
    },
    name: {
      label: copy.nameLabel,
      placeholder: copy.namePlaceholder,
      type: "text",
      autoComplete: "name",
      dir: undefined,
    },
  }[searchType] || {
    label: copy.orderNumberLabel,
    placeholder: copy.orderNumberPlaceholder,
    type: "text",
    autoComplete: "off",
    dir: "ltr",
  };

  return (
    <section className="min-h-screen bg-[#FFF8EE] px-4 pb-16 pt-14 transition-colors duration-300 dark:bg-[#041817] sm:px-6 sm:pt-20">
      <div className="mx-auto max-w-4xl">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
            {copy.description}
          </p>
        </header>

        <section className="mt-8 rounded-3xl border border-[#E8D8C3] bg-[#FFF1E0] p-5 shadow-[0_12px_30px_rgba(15,118,110,0.08)] dark:border-[#123B38] dark:bg-[#072A28] sm:p-8">
          <form onSubmit={searchOrder} className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {copy.searchTypeLabel}
              <select
                value={searchType}
                onChange={handleSearchTypeChange}
                className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-base font-normal text-[#073B3A] outline-none transition-colors focus:border-[#0F766E] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#FFF4E6] ${focusRing}`}
              >
                {searchTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {activeSearchField.label}
              <input
                type={activeSearchField.type}
                value={form[searchType]}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    [searchType]: event.target.value,
                  }))
                }
                placeholder={activeSearchField.placeholder}
                autoComplete={activeSearchField.autoComplete}
                dir={activeSearchField.dir}
                className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-base font-normal text-[#073B3A] outline-none transition-colors placeholder:text-[#5C7A76] focus:border-[#0F766E] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#FFF4E6] ${focusRing}`}
              />
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={searching}
                className={`btn-shine inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF8A65] px-7 py-3.5 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] disabled:cursor-wait disabled:opacity-70 sm:w-auto ${focusRing}`}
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

        {results.length > 0 && (
          <section
            aria-labelledby="tracking-results-title"
            className="mt-8 rounded-3xl border border-[#E8D8C3] bg-[#FFF1E0] p-5 shadow-[0_12px_30px_rgba(15,118,110,0.08)] dark:border-[#123B38] dark:bg-[#072A28] sm:p-8"
          >
            <h2
              id="tracking-results-title"
              className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]"
            >
              {copy.resultsTitle}
            </h2>
            <p className="mt-1 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
              {copy.selectOrder}
            </p>
            <ul className="mt-4 space-y-3">
              {results.map((candidate) => {
                const candidateStatus = normalizeOrderStatus(
                  candidate.status || "new"
                );
                const isSelected =
                  order?.id != null && order.id === candidate.id;
                return (
                  <li key={candidate.id || formatOrderNumber(candidate)}>
                    <button
                      type="button"
                      onClick={() => selectOrder(candidate)}
                      aria-pressed={isSelected}
                      className={`flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border px-4 py-3 text-start text-sm transition-colors ${focusRing} ${
                        isSelected
                          ? "border-[#FF8A65] bg-[#FF8A65]/15 dark:bg-[#FF8A65]/10"
                          : "border-[#E8D8C3] bg-[#FFF8EE] hover:border-[#0F766E] dark:border-[#123B38] dark:bg-[#041817]/50"
                      }`}
                    >
                      <span dir="ltr" className="font-heading font-bold text-[#073B3A] dark:text-[#2DD4BF]">
                        #{formatOrderNumber(candidate)}
                      </span>
                      <span className="font-semibold text-[#073B3A] dark:text-[#FFF4E6]">
                        {candidate.customerName || "—"}
                      </span>
                      <span className="text-[#5C7A76] dark:text-[#B9D2CC]">
                        {statusLabels[candidateStatus] || copy.statusNew}
                      </span>
                      <span className="text-[#5C7A76] dark:text-[#B9D2CC]">
                        {formatDate(candidate.createdAt)}
                      </span>
                      <span className="ms-auto font-bold text-[#F2704F] dark:text-[#FFAB91]">
                        {formatPrice(candidate.total)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {order && (
          <section
            aria-labelledby="tracking-details-title"
            aria-live="polite"
            className="mt-8 space-y-5 motion-safe:animate-[fadeIn_350ms_ease-out]"
          >
            <article className="overflow-hidden rounded-3xl border border-[#E8D8C3] bg-[#FFF1E0] shadow-sm dark:border-[#123B38] dark:bg-[#072A28]">
              <div className="flex flex-col gap-3 bg-[#073B3A] px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div>
                  <p className="text-sm font-semibold text-white/75">{copy.detailsTitle}</p>
                  <h2 id="tracking-details-title" className="mt-1 font-heading text-2xl font-bold">
                    {copy.orderNumber}{" "}
                    <span dir="ltr" className="inline-block text-[#FFAB91]">
                      #{formatOrderNumber(order)}
                    </span>
                  </h2>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FFF1E0]/10 px-4 py-2 text-sm font-bold">
                  {normalizedOrderStatus === "cancelled" ? (
                    <FiXCircle aria-hidden="true" />
                  ) : (
                    <FiPackage aria-hidden="true" />
                  )}
                  {statusLabels[normalizedOrderStatus] || copy.statusNew}
                </span>
              </div>

              <div className="grid gap-4 border-b border-[#E8D8C3] p-5 dark:border-[#123B38] sm:grid-cols-2 sm:p-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#5C7A76] dark:text-[#B9D2CC]">
                    {copy.customerName}
                  </p>
                  <p className="mt-1 font-semibold text-[#073B3A] dark:text-[#FFF4E6]">
                    {order.customerName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#5C7A76] dark:text-[#B9D2CC]">
                    {copy.orderDate}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#073B3A] dark:text-[#FFF4E6]">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-8">
                {normalizedOrderStatus === "cancelled" ? (
                  <div className="flex gap-3 rounded-2xl border border-[#F2E3C6] bg-[#F2E3C6]/50 p-4 text-[#073B3A] dark:border-[#7A6339] dark:bg-[#7A6339]/20 dark:text-[#F2E3C6]">
                    <FiXCircle className="mt-0.5 shrink-0 text-xl" aria-hidden="true" />
                    <div>
                      <h3 className="font-bold">{copy.statusCancelled}</h3>
                      <p className="mt-1 text-sm leading-relaxed">{copy.cancelledMessage}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.orderStatus}
                    </h3>
                    <ol className="relative mt-6 grid grid-cols-4 gap-1">
                      <div className="absolute inset-x-[12.5%] top-5 h-1 rounded-full bg-[#E8D8C3] dark:bg-[#123B38]" />
                      <div
                        className="absolute start-[12.5%] top-5 h-1 rounded-full bg-[#0F766E] transition-all duration-500"
                        style={{
                          width: `${(orderStatusIndex / (orderSteps.length - 1)) * 75}%`,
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
                              : step.key === "on_the_way"
                                ? copy.statusOnTheWay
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
                                  ? "border-[#0F766E] bg-[#0F766E] text-white"
                                  : "border-[#E8D8C3] bg-[#FFF1E0] text-[#5C7A76] dark:border-[#123B38] dark:bg-[#041817] dark:text-[#B9D2CC]"
                              } ${current ? "motion-safe:animate-pulse ring-4 ring-[#FF8A65]/40" : ""}`}
                            >
                              <Icon aria-hidden="true" />
                            </span>
                            <span className={`mt-2 text-xs font-bold sm:text-sm ${complete ? "text-[#073B3A] dark:text-[#2DD4BF]" : "text-[#5C7A76] dark:text-[#B9D2CC]"}`}>
                              {label}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </div>

              <div className="grid gap-6 border-t border-[#E8D8C3] bg-[#FFF8EE]/70 p-5 dark:border-[#123B38] dark:bg-[#041817]/40 sm:grid-cols-[1.2fr_0.8fr] sm:p-8">
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {copy.itemsTitle}
                  </h3>
                  {Array.isArray(order.items) && order.items.length > 0 ? (
                    <ul className="mt-3 divide-y divide-[#E8D8C3] dark:divide-[#123B38]">
                      {order.items.map((item, index) => (
                        <li key={`${item.id ?? item.name ?? "item"}-${index}`} className="flex items-start justify-between gap-3 py-3 text-sm">
                          <span className="min-w-0 text-[#5C7A76] dark:text-[#B9D2CC]">
                            {item.name || "—"} <span dir="ltr">× {item.qty}</span>
                          </span>
                          <span className="shrink-0 font-bold text-[#F2704F] dark:text-[#FFAB91]">
                            {formatPrice((Number(item.price) || 0) * (Number(item.qty) || 0))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                      {copy.noItems}
                    </p>
                  )}
                  <OrderBreakdown
                    breakdown={getOrderBreakdown(order)}
                    labels={copy}
                    formatPrice={formatPrice}
                    className="mt-4 border-t border-[#E8D8C3] pt-4 dark:border-[#123B38]"
                  />
                </div>

                <div className="rounded-3xl border border-[#E8D8C3] bg-[#FFF1E0] p-4 dark:border-[#123B38] dark:bg-[#072A28] sm:p-5">
                  <dl className="space-y-4">
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wide text-[#5C7A76] dark:text-[#B9D2CC]">
                        {copy.paymentMethod}
                      </dt>
                      <dd className="mt-1 font-semibold text-[#073B3A] dark:text-[#FFF4E6]">
                        {paymentMethodText}
                        {order.paymentMethod === "wallet" && order.paymentProvider
                          ? ` · ${order.paymentProvider === "vodafone" ? cartCopy.paymentVodafone : order.paymentProvider === "etisalat" ? cartCopy.paymentEtisalat : order.paymentProvider === "orange" ? cartCopy.paymentOrange : ""}`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wide text-[#5C7A76] dark:text-[#B9D2CC]">
                        {copy.paymentStatus}
                      </dt>
                      <dd>
                        <span
                          className={`mt-1 inline-flex rounded-full px-3 py-1 text-sm font-bold ${
                            normalizedOrderStatus !== "cancelled" && paymentStatus === "verified"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                              : normalizedOrderStatus !== "cancelled" && paymentStatus === "rejected"
                                ? "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-200"
                                : "bg-[#F2E3C6] text-[#073B3A] dark:bg-[#7A6339]/40 dark:text-[#F2E3C6]"
                          }`}
                        >
                          {displayedPaymentText[0]}
                        </span>
                        {displayedPaymentText[1] && (
                          <p className="mt-2 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
                            {displayedPaymentText[1]}
                          </p>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {paymentStatus === "rejected" && (
                    <form
                      onSubmit={submitReplacementProof}
                      className="mt-5 border-t border-[#E8D8C3] pt-5 dark:border-[#123B38]"
                    >
                      <h3 className="font-heading text-base font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                        {copy.uploadTitle}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
                        {copy.uploadInstructions}
                      </p>
                      <label className="mt-4 block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                        {copy.uploadLabel}
                        <input
                          ref={proofInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleProofSelection}
                          className={`mt-2 block w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-[#0F766E] file:px-4 file:py-2 file:font-bold file:text-white dark:border-[#123B38] dark:bg-[#041817] ${focusRing}`}
                        />
                      </label>
                      {selectedProof && (
                        <div className="mt-4">
                          <img
                            src={selectedProof}
                            alt={copy.uploadLabel}
                            className="max-h-56 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] object-contain dark:border-[#123B38] dark:bg-[#041817]"
                          />
                          <button
                            type="button"
                            onClick={removeSelectedProof}
                            className={`mt-2 rounded-full border border-[#E8D8C3] px-4 py-2 text-sm font-bold text-[#073B3A] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E]/10 dark:border-[#123B38] dark:text-[#FFF4E6] ${focusRing}`}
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
                        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF8A65] px-5 py-3 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] disabled:cursor-wait disabled:opacity-70 ${focusRing}`}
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
    </section>
  );
}