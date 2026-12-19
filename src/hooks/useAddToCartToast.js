import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, selectCartItems } from "../store/cartSlice";
import { translations } from "../data/translations";

// Adds a dish to the cart and shows a short confirmation message.
export default function useAddToCartToast() {
  const dispatch = useDispatch();
  const lang = useSelector((state) => state.language.lang);
  const cartItems = useSelector(selectCartItems);
  const cartIds = useMemo(() => new Set(cartItems.map((item) => item.id)), [cartItems]);
  const [toast, setToast] = useState("");
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const addDish = useCallback(
    (dish) => {
      // A dish already in the cart is changed from the Cart page only.
      if (cartIds.has(dish.id)) return;
      dispatch(addToCart(dish));
      const name = lang === "ar" ? dish.nameAr : dish.nameEn;
      setToast(`${name} — ${translations[lang].cartPage.addedToCart}`);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setToast(""), 3000);
    },
    [dispatch, lang, cartIds]
  );

  const isInCart = useCallback((id) => cartIds.has(id), [cartIds]);

  const toastAction = useMemo(
    () => ({ to: "/cart", label: translations[lang].cartPage.viewCart }),
    [lang]
  );

  return { addDish, isInCart, toast, toastAction };
}
