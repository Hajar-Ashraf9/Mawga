import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiClock, FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { translations } from "../data/translations";
import {
  changeQuantity,
  clearCart,
  removeFromCart,
  selectCartItems,
  selectCartTotal,
} from "../store/cartSlice";
import {
  calculateTotals,
  createOrder,
  formatOrderNumber,
  getOrderBreakdown,
} from "../services/orderService";
import { DELIVERY_TIME_MAX, DELIVERY_TIME_MIN } from "../config/delivery";
import { getMenuItems } from "../services/menuService";
import Reveal from "../components/Reveal";
import DishImage from "../components/DishImage";
import OrderBreakdown from "../components/OrderBreakdown";
import Toast from "../components/admin/Toast";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#041817]";

export default function Cart() {
  const dispatch = useDispatch();
  const lang = useSelector((state) => state.language.lang);
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const itemsCount = items.length;
  const cartBreakdown = calculateTotals(total);
  const copy = translations[lang].cartPage;
  const visit = translations[lang].visit;
  const [checkout, setCheckout] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
    paymentMethod: "cash",
    paymentReference: "",
    walletProvider: "vodafone",
    walletMobile: "",
    paymentProof: "",
    cardHolderName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [menuImagesById, setMenuImagesById] = useState(() => new Map());
  const [toast, setToast] = useState("");
  const [confirmingClear, setConfirmingClear] = useState(false);
  const toastTimerRef = useRef(null);
  const clearButtonRef = useRef(null);
  const restoreClearFocusRef = useRef(false);
  const [confirmingRemoveId, setConfirmingRemoveId] = useState(null);
  const removeButtonsRef = useRef(new Map());
  const restoreRemoveFocusIdRef = useRef(null);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  // Return focus to the clear button after the confirmation is cancelled.
  useEffect(() => {
    if (!confirmingClear && restoreClearFocusRef.current) {
      restoreClearFocusRef.current = false;
      clearButtonRef.current?.focus();
    }
  }, [confirmingClear]);

  // Return focus to the dish's delete button after its confirmation is cancelled.
  useEffect(() => {
    const restoreId = restoreRemoveFocusIdRef.current;
    if (confirmingRemoveId === null && restoreId !== null) {
      restoreRemoveFocusIdRef.current = null;
      removeButtonsRef.current.get(restoreId)?.focus();
    }
  }, [confirmingRemoveId]);

  const cancelRemove = () => {
    restoreRemoveFocusIdRef.current = confirmingRemoveId;
    setConfirmingRemoveId(null);
  };

  const showToast = (message) => {
    setToast(message);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 3000);
  };

  const removeItem = (item) => {
    setConfirmingRemoveId(null);
    dispatch(removeFromCart(item.id));
    const name = lang === "ar" ? item.nameAr : item.nameEn;
    showToast(`${name} — ${copy.removedFromCart}`);
  };

  const cancelClear = () => {
    restoreClearFocusRef.current = true;
    setConfirmingClear(false);
  };

  const confirmClear = () => {
    dispatch(clearCart());
    setConfirmingClear(false);
    showToast(copy.cartCleared);
  };

  useEffect(() => {
    let active = true;
    getMenuItems()
      .then((menuItems) => {
        if (!active) return;
        setMenuImagesById(
          new Map(menuItems.map((menuItem) => [menuItem.id, menuItem.imageUrl]))
        );
      })
      .catch(() => {
        // Fallback to seed/gallery images when menu storage is unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  const formatPrice = (price) =>
    lang === "ar" ? `${price} ج.م` : `${price} EGP`;

  const deliveryTimeText = `${DELIVERY_TIME_MIN}–${DELIVERY_TIME_MAX} ${copy.deliveryTimeUnit}`;
  const breakdownLabels = {
    itemsCount: copy.itemsCount,
    subtotal: copy.subtotal,
    deliveryFee: copy.deliveryFee,
    total: copy.total,
  };

  const updateCheckout = (event) => {
    setCheckout((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handlePaymentProof = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError(copy.paymentProofError);
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxSize = 1200;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setCheckout((current) => ({
          ...current,
          paymentProof: canvas.toDataURL("image/jpeg", 0.82),
        }));
        setError("");
      };
      image.onerror = () => setError(copy.paymentProofError);
      image.src = reader.result;
    };
    reader.onerror = () => setError(copy.paymentProofError);
    reader.readAsDataURL(file);
  };

  const submitOrder = async (event) => {
    event.preventDefault();
    if (!checkout.name.trim() || !checkout.phone.trim() || !checkout.address.trim()) {
      setError(copy.requiredError);
      return;
    }
    if (checkout.paymentMethod === "visa") {
      const cardDigits = checkout.cardNumber.replace(/\s/g, "");
      const expiryDigits = checkout.cardExpiry.replace(/\s/g, "").replace("/", "");
      if (
        !checkout.cardHolderName.trim() ||
        cardDigits.length !== 16 ||
        !/^\d{4}$/.test(expiryDigits) ||
        !/^\d{3,4}$/.test(checkout.cardCvv)
      ) {
        setError(copy.cardFormError);
        return;
      }
    }
    if (checkout.paymentMethod === "wallet" && !checkout.paymentReference.trim()) {
      setError(copy.paymentReferenceError);
      return;
    }
    if (checkout.paymentMethod === "wallet" && !checkout.paymentProof) {
      setError(copy.paymentProofRequired);
      return;
    }
    if (
      checkout.paymentMethod === "wallet" &&
      !checkout.walletMobile.trim()
    ) {
      setError(copy.walletMobileError);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const orderItems = items.map((item) => ({
        id: item.id,
        name: lang === "ar" ? item.nameAr : item.nameEn,
        price: item.price,
        qty: item.qty,
      }));
      const order = await createOrder({
        customerName: checkout.name.trim(),
        phone: checkout.phone.trim(),
        address: checkout.address.trim(),
        notes: checkout.notes.trim(),
        items: orderItems,
        status: "new",
        paymentMethod: checkout.paymentMethod,
        paymentReference:
          checkout.paymentMethod === "wallet" ? checkout.paymentReference.trim() : "",
        paymentProvider:
          checkout.paymentMethod === "wallet" ? checkout.walletProvider : "none",
        walletMobile:
          checkout.paymentMethod === "wallet" ? checkout.walletMobile.trim() : "",
        paymentProof:
          checkout.paymentMethod === "wallet" ? checkout.paymentProof : "",
        paymentStatus:
          checkout.paymentMethod === "cash"
            ? "cash_on_delivery"
            : "pending_verification",
      });
      setCompletedOrder(order);
      setCheckout((current) => ({
        ...current,
        cardHolderName: "",
        cardNumber: "",
        cardExpiry: "",
        cardCvv: "",
        paymentProof: "",
      }));
      dispatch(clearCart());
    } catch {
      setError(copy.saveError);
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppHref = () => {
    if (!completedOrder) return "";
    const orderBreakdown = getOrderBreakdown(completedOrder);
    const itemLines = completedOrder.items.map(
      (item) => `• ${item.name} × ${item.qty} — ${formatPrice(item.price * item.qty)}`
    );
    const message = [
      copy.whatsappPrefix,
      "",
      `${copy.whatsappOrderNumber}: ${formatOrderNumber(completedOrder)}`,
      `${copy.whatsappName}: ${completedOrder.customerName}`,
      `${copy.whatsappPhone}: ${completedOrder.phone}`,
      `${copy.whatsappAddress}: ${completedOrder.address}`,
      `${copy.whatsappItems}:`,
      ...itemLines,
      `${copy.whatsappNotes}: ${completedOrder.notes || "-"}`,
      `${copy.subtotal}: ${formatPrice(orderBreakdown.subtotal)}`,
      `${copy.deliveryFee}: ${formatPrice(orderBreakdown.deliveryFee)}`,
      `${copy.whatsappTotal}: ${formatPrice(orderBreakdown.total)}`,
      `${copy.deliveryTime}: ${deliveryTimeText}`,
      `${copy.paymentMethodTitle}: ${completedOrder.paymentMethod === "cash"
        ? copy.paymentCash
        : completedOrder.paymentMethod === "visa"
          ? copy.paymentVisa
          : completedOrder.paymentProvider === "vodafone"
            ? copy.paymentVodafone
            : completedOrder.paymentProvider === "etisalat"
              ? copy.paymentEtisalat
              : copy.paymentOrange}`,
      completedOrder.paymentReference
        ? `${copy.paymentReferenceLabel}: ${completedOrder.paymentReference}`
        : "",
      completedOrder.walletMobile
        ? `${copy.walletMobileLabel}: ${completedOrder.walletMobile}`
        : "",
      completedOrder.paymentProof ? copy.paymentProofLabel : "",
    ].join("\n");
    return `https://wa.me/${visit.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <>
      <Toast toast={toast} />
      <section className="bg-[#FFF8EE] pt-14 pb-10 transition-colors duration-300 dark:bg-[#041817] sm:pt-20 sm:pb-12">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-5xl">
            {copy.title}
          </h1>
        </Reveal>
      </section>

      <section className="border-y border-[#E8D8C3] bg-[#FFF1E0] py-14 transition-colors duration-300 dark:border-[#123B38] dark:bg-[#072A28] sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {completedOrder ? (
            <div
              role="status"
              className="mx-auto max-w-xl rounded-2xl border border-[#E8D8C3] bg-[#FFF8EE] p-6 text-center dark:border-[#123B38] dark:bg-[#041817] sm:p-8"
            >
              <h2 className="font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                {copy.successTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:text-base">
                {copy.successText}
              </p>
              {Array.isArray(completedOrder.items) && completedOrder.items.length > 0 && (
                <ul className="mt-5 divide-y divide-[#E8D8C3] rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 text-start dark:divide-[#123B38] dark:border-[#123B38] dark:bg-[#072A28]">
                  {completedOrder.items.map((item, index) => (
                    <li
                      key={`${item.id ?? item.name ?? "item"}-${index}`}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="shrink-0 overflow-hidden rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] dark:border-[#123B38] dark:bg-[#041817]">
                        <DishImage
                          dish={item}
                          menuImagesById={menuImagesById}
                          alt={item.name}
                          width={56}
                          height={56}
                          className="h-12 w-12 object-cover sm:h-14 sm:w-14"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-heading text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-base">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#5C7A76] dark:text-[#B9D2CC]" dir="ltr">
                          × {item.qty}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                        {formatPrice((Number(item.price) || 0) * (Number(item.qty) || 0))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <OrderBreakdown
                breakdown={getOrderBreakdown(completedOrder)}
                labels={breakdownLabels}
                formatPrice={formatPrice}
                className="mt-4 text-start"
              />
              <p className="mt-3 inline-flex items-center justify-center gap-1.5 text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                <FiClock aria-hidden="true" />
                <span>
                  {copy.deliveryTime}: {deliveryTimeText}
                </span>
              </p>
              <p className="mt-2 text-sm font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                {copy.orderNumberLabel}:{" "}
                <span dir="ltr" className="inline-block text-[#073B3A] dark:text-[#2DD4BF]">
                  {formatOrderNumber(completedOrder)}
                </span>
              </p>
              <p className="mt-3 text-sm font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                {completedOrder.paymentMethod === "cash"
                  ? copy.paymentCashPending
                  : copy.paymentPending}
              </p>
              <Link
                to="/order-tracking"
                className={`mt-5 inline-block rounded-full border border-[#0F766E] px-7 py-3 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-white dark:text-[#FFF4E6] dark:hover:text-[#041817] ${focusRing}`}
              >
                {copy.trackOrder}
              </Link>
              <a
                href={buildWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 inline-block rounded-full bg-[#FF8A65] px-7 py-3 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRing}`}
              >
                {copy.whatsappOrder}
              </a>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center">
              <p className="text-base leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
                {copy.empty}
              </p>
              <Link
                to="/menu"
                className={`mt-6 inline-block rounded-full bg-[#FF8A65] px-7 py-3 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRing}`}
              >
                {copy.browseMenu}
              </Link>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#E8D8C3] border-y border-[#E8D8C3] dark:divide-[#123B38] dark:border-[#123B38]">
                {items.map((item) => {
                  const name = lang === "ar" ? item.nameAr : item.nameEn;
                  return (
                    <li key={item.id} className="py-5 sm:py-6">
                      <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                        <div className="shrink-0 overflow-hidden rounded-2xl border border-[#E8D8C3] bg-[#FFF8EE] dark:border-[#123B38] dark:bg-[#041817]">
                          <DishImage
                            dish={item}
                            menuImagesById={menuImagesById}
                            alt={name}
                            width={80}
                            height={80}
                            className="h-16 w-16 object-cover sm:h-20 sm:w-20"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h2 className="font-heading text-xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                            {name}
                          </h2>
                          <p className="mt-1 text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                            {formatPrice(item.price)}
                          </p>
                          {item.qty >= 2 && (
                            <p
                              dir="ltr"
                              className={`mt-1 text-sm font-bold text-[#173F3E] dark:text-[#FFF4E6] ${lang === "ar" ? "text-right" : "text-left"}`}
                            >
                              {item.price} × {item.qty} = {formatPrice(item.price * item.qty)}
                            </p>
                          )}
                        </div>

                        <div
                          className="ms-auto flex items-center gap-2"
                          aria-label={copy.quantity}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(changeQuantity({ id: item.id, qty: item.qty - 1 }))
                            }
                            disabled={item.qty <= 1}
                            aria-label={`${copy.decrease} ${name}`}
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D8C3] text-[#0F766E] transition-colors hover:border-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#E8D8C3] dark:border-[#123B38] dark:text-[#2DD4BF] dark:disabled:hover:border-[#123B38] ${focusRing}`}
                          >
                            <FiMinus aria-hidden="true" />
                          </button>
                          <span
                            aria-live="polite"
                            className="w-8 text-center font-bold text-[#073B3A] dark:text-[#FFF4E6]"
                          >
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(changeQuantity({ id: item.id, qty: item.qty + 1 }))
                            }
                            aria-label={`${copy.increase} ${name}`}
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D8C3] text-[#0F766E] transition-colors hover:border-[#0F766E] dark:border-[#123B38] dark:text-[#2DD4BF] ${focusRing}`}
                          >
                            <FiPlus aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            ref={(node) => {
                              if (node) removeButtonsRef.current.set(item.id, node);
                              else removeButtonsRef.current.delete(item.id);
                            }}
                            onClick={() => setConfirmingRemoveId(item.id)}
                            aria-label={`${copy.remove} ${name}`}
                            aria-expanded={confirmingRemoveId === item.id}
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D8C3] text-[#5C7A76] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:text-[#B9D2CC] dark:hover:text-[#2DD4BF] ${focusRing}`}
                          >
                            <FiTrash2 aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      {confirmingRemoveId === item.id && (
                        <div
                          role="group"
                          aria-label={`${copy.removeConfirm} ${name}`}
                          onKeyDown={(event) => {
                            if (event.key === "Escape") cancelRemove();
                          }}
                          className="animate-fade-in mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2704F]/50 bg-[#FFF8EE] px-4 py-3 dark:border-[#FFAB91]/40 dark:bg-[#041817]"
                        >
                          <p className="flex items-center gap-2 text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                            <FiTrash2 aria-hidden="true" className="shrink-0 text-[#F2704F] dark:text-[#FFAB91]" />
                            {copy.removeConfirm}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => removeItem(item)}
                              className={`inline-flex min-h-11 items-center justify-center rounded-full bg-[#FF8A65] px-4 py-2 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#F2704F] dark:hover:bg-[#FFAB91] ${focusRing}`}
                            >
                              {copy.removeConfirmYes}
                            </button>
                            <button
                              type="button"
                              autoFocus
                              onClick={cancelRemove}
                              className={`inline-flex min-h-11 items-center justify-center rounded-full border border-[#E8D8C3] px-4 py-2 text-sm font-bold text-[#073B3A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] ${focusRing}`}
                            >
                              {copy.clearConfirmNo}
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 flex flex-col items-end gap-5">
                {confirmingClear ? (
                  <div
                    role="group"
                    aria-labelledby="clear-cart-title"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") cancelClear();
                    }}
                    className="animate-fade-in w-full rounded-3xl border border-[#F2704F]/50 bg-[#FFF8EE] p-5 text-start shadow-sm dark:border-[#FFAB91]/40 dark:bg-[#041817] sm:max-w-xs"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF8A65]/20 text-lg text-[#F2704F] dark:bg-[#FF8A65]/15 dark:text-[#FFAB91]">
                        <FiTrash2 aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p
                          id="clear-cart-title"
                          className="font-heading text-lg font-bold text-[#073B3A] dark:text-[#FFF4E6]"
                        >
                          {copy.clearConfirmTitle}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
                          {copy.clearConfirmText}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={confirmClear}
                        className={`inline-flex min-h-11 items-center justify-center rounded-full bg-[#FF8A65] px-5 py-2 text-sm font-bold text-[#073B3A] transition-colors hover:bg-[#F2704F] dark:hover:bg-[#FFAB91] ${focusRing}`}
                      >
                        {copy.clearConfirmYes}
                      </button>
                      <button
                        type="button"
                        autoFocus
                        onClick={cancelClear}
                        className={`inline-flex min-h-11 items-center justify-center rounded-full border border-[#E8D8C3] px-5 py-2 text-sm font-bold text-[#073B3A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#123B38] dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] ${focusRing}`}
                      >
                        {copy.clearConfirmNo}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    ref={clearButtonRef}
                    type="button"
                    onClick={() => setConfirmingClear(true)}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E8D8C3] px-5 py-2 text-sm font-bold text-[#5C7A76] transition-colors hover:border-[#F2704F] hover:text-[#F2704F] dark:border-[#123B38] dark:text-[#B9D2CC] dark:hover:border-[#FFAB91] dark:hover:text-[#FFAB91] ${focusRing}`}
                  >
                    <FiTrash2 aria-hidden="true" />
                    {copy.clearCart}
                  </button>
                )}
                <div className="w-full rounded-2xl border border-[#E8D8C3] bg-[#FFF8EE] p-5 dark:border-[#123B38] dark:bg-[#041817] sm:p-7">
                  <OrderBreakdown
                    breakdown={cartBreakdown}
                    labels={breakdownLabels}
                    formatPrice={formatPrice}
                    itemsCount={itemsCount}
                    large
                  />
                  {cartBreakdown.hasBreakdown && (
                    <p className="mt-2 text-end text-sm text-[#5C7A76] dark:text-[#B9D2CC]">
                      {copy.includesDelivery} ({formatPrice(cartBreakdown.deliveryFee)})
                    </p>
                  )}
                  <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                    <FiClock aria-hidden="true" />
                    <span>
                      {copy.deliveryTime}: {deliveryTimeText}
                    </span>
                  </p>
                </div>
              </div>

              <form
                onSubmit={submitOrder}
                className="mt-8 rounded-2xl border border-[#E8D8C3] bg-[#FFF8EE] p-5 dark:border-[#123B38] dark:bg-[#041817] sm:p-7"
              >
                <h2 className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                  {copy.checkoutTitle}
                </h2>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {copy.nameLabel}
                    <input
                      name="name"
                      value={checkout.name}
                      onChange={updateCheckout}
                      placeholder={copy.namePlaceholder}
                      required
                      className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                    />
                  </label>
                  <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {copy.phoneLabel}
                    <input
                      name="phone"
                      type="tel"
                      value={checkout.phone}
                      onChange={updateCheckout}
                      placeholder={copy.phonePlaceholder}
                      required
                      className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                    />
                  </label>
                  <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:col-span-2">
                    {copy.addressLabel}
                    <textarea
                      name="address"
                      value={checkout.address}
                      onChange={updateCheckout}
                      rows="3"
                      placeholder={copy.addressPlaceholder}
                      required
                      className={`mt-2 w-full resize-y rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                    />
                  </label>
                  <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:col-span-2">
                    {copy.notesLabel}
                    <textarea
                      name="notes"
                      value={checkout.notes}
                      onChange={updateCheckout}
                      rows="3"
                      placeholder={copy.notesPlaceholder}
                      className={`mt-2 w-full resize-y rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                    />
                  </label>
                </div>
                <fieldset className="mt-6">
                  <legend className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                    {copy.paymentMethodTitle}
                  </legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {[
                      ["cash", copy.paymentCash],
                      ["visa", copy.paymentVisa],
                      ["wallet", copy.paymentWallet],
                    ].map(([value, label]) => (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-colors ${
                          checkout.paymentMethod === value
                            ? "border-[#0F766E] bg-[#FFF1E0] text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#072A28] dark:text-[#2DD4BF]"
                            : "border-[#E8D8C3] text-[#073B3A] dark:border-[#123B38] dark:text-[#FFF4E6]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={value}
                          checked={checkout.paymentMethod === value}
                          onChange={updateCheckout}
                          className="accent-[#0F766E]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {checkout.paymentMethod === "visa" && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:col-span-2">
                      {copy.cardHolderLabel}
                      <input
                        name="cardHolderName"
                        value={checkout.cardHolderName}
                        onChange={updateCheckout}
                        placeholder={copy.cardHolderPlaceholder}
                        required
                        autoComplete="cc-name"
                        className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                      />
                    </label>
                    <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:col-span-2">
                      {copy.cardNumberLabel}
                      <input
                        name="cardNumber"
                        value={checkout.cardNumber}
                        onChange={(event) =>
                          setCheckout((current) => ({
                            ...current,
                            cardNumber: event.target.value
                              .replace(/\D/g, "")
                              .slice(0, 16)
                              .replace(/(\d{4})(?=\d)/g, "$1 "),
                          }))
                        }
                        placeholder="0000 0000 0000 0000"
                        inputMode="numeric"
                        maxLength="19"
                        required
                        autoComplete="cc-number"
                        className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                        dir="ltr"
                      />
                    </label>
                    <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.cardExpiryLabel}
                      <input
                        name="cardExpiry"
                        value={checkout.cardExpiry}
                        onChange={(event) => {
                          const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                          setCheckout((current) => ({
                            ...current,
                            cardExpiry: digits.length > 2
                              ? `${digits.slice(0, 2)} / ${digits.slice(2)}`
                              : digits,
                          }));
                        }}
                        placeholder="MM / YY"
                        inputMode="numeric"
                        maxLength="7"
                        required
                        autoComplete="cc-exp"
                        className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                        dir="ltr"
                      />
                    </label>
                    <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.cardCvvLabel}
                      <input
                        name="cardCvv"
                        type="password"
                        value={checkout.cardCvv}
                        onChange={(event) =>
                          setCheckout((current) => ({
                            ...current,
                            cardCvv: event.target.value.replace(/\D/g, "").slice(0, 4),
                          }))
                        }
                        placeholder="CVV"
                        inputMode="numeric"
                        maxLength="4"
                        required
                        autoComplete="cc-csc"
                        className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                        dir="ltr"
                      />
                    </label>
                    <p className="text-xs leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC] sm:col-span-2">
                      {copy.cardDemoNotice}
                    </p>
                  </div>
                )}

                {checkout.paymentMethod === "wallet" && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.walletProviderLabel}
                      <select
                        name="walletProvider"
                        value={checkout.walletProvider}
                        onChange={updateCheckout}
                        className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none focus:border-[#0F766E] dark:border-[#123B38] dark:bg-[#072A28] ${focusRing}`}
                      >
                        <option value="vodafone">{copy.paymentVodafone}</option>
                        <option value="etisalat">{copy.paymentEtisalat}</option>
                        <option value="orange">{copy.paymentOrange}</option>
                      </select>
                    </label>
                    <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.walletMobileLabel}
                      <input
                        name="walletMobile"
                        type="tel"
                        value={checkout.walletMobile}
                        onChange={updateCheckout}
                        placeholder={copy.walletMobilePlaceholder}
                        required
                        className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none focus:border-[#0F766E] dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                      />
                    </label>
                  </div>
                )}

                {checkout.paymentMethod === "wallet" && (
                  <div className="mt-5">
                    {checkout.paymentMethod === "wallet" && (
                      <label className="mt-2 block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                        {copy.paymentReferenceLabel}
                        <input
                          name="paymentReference"
                          value={checkout.paymentReference}
                          onChange={updateCheckout}
                          placeholder={copy.paymentReferencePlaceholder}
                          required
                          className={`mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#123B38] dark:bg-[#072A28] dark:placeholder:text-[#B9D2CC] ${focusRing}`}
                        />
                      </label>
                    )}
                    <label className="mt-4 block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
                      {copy.paymentProofLabel}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePaymentProof}
                        required
                        className={`mt-2 block w-full rounded-xl border border-[#E8D8C3] bg-[#FFF1E0] px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-[#FF8A65] file:px-4 file:py-2 file:text-sm file:font-bold file:text-[#073B3A] dark:border-[#123B38] dark:bg-[#072A28] dark:file:bg-[#FF8A65] dark:file:text-[#041817] ${focusRing}`}
                      />
                    </label>
                    {checkout.paymentProof && (
                      <div className="mt-3 flex items-end gap-4">
                        <div>
                          <p className="mb-2 text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                            {copy.paymentProofPreview}
                          </p>
                          <img
                            src={checkout.paymentProof}
                            alt={copy.paymentProofPreview}
                            className="h-28 w-40 rounded-xl border border-[#E8D8C3] object-cover dark:border-[#123B38]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setCheckout((current) => ({ ...current, paymentProof: "" }))}
                          className={`rounded-full border border-[#E8D8C3] px-4 py-2 text-sm font-bold text-red-700 dark:border-[#123B38] dark:text-red-300 ${focusRing}`}
                        >
                          {copy.removePaymentProof}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <p className="mt-4 text-xs leading-relaxed text-[#5C7A76] dark:text-[#B9D2CC]">
                  {copy.paymentDemoNote}
                </p>
                {error && (
                  <p role="alert" className="mt-4 text-sm font-bold text-red-700 dark:text-red-300">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className={`btn-shine mt-5 w-full rounded-full bg-[#FF8A65] px-8 py-4 text-base font-bold text-[#073B3A] transition-colors hover:bg-[#0F766E] hover:text-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#FF8A65] dark:text-[#073B3A] dark:hover:bg-[#0F766E] dark:hover:text-[#FFFFFF] ${focusRing}`}
                >
                  {submitting ? copy.loading : copy.submitOrder}
                </button>
              </form>

              <div className="mt-8 text-center">
                <Link
                  to="/menu"
                  className={`inline-block rounded-full border border-[#E8D8C3] px-7 py-3 text-sm font-bold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#123B38] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#041817] ${focusRing}`}
                >
                  {copy.continueShopping}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
