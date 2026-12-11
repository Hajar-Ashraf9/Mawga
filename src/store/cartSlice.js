import { createSlice } from "@reduxjs/toolkit";

const CART_STORAGE_KEY = "mawga_cart";

const getInitialCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.items)) return parsed;
    }
  } catch {
    // Ignore unavailable or invalid browser storage.
  }
  return { items: [] };
};

const saveCart = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items }));
  } catch {
    // Ignore unavailable browser storage.
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: getInitialCart(),
  reducers: {
    addToCart: (state, action) => {
      const dish = action.payload;
      const existing = state.items.find((item) => item.id === dish.id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.items.push({
          id: dish.id,
          nameAr: dish.nameAr,
          nameEn: dish.nameEn,
          price: dish.price,
          imageUrl: dish.imageUrl || "",
          qty: 1,
        });
      }
      saveCart(state.items);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
      saveCart(state.items);
    },
    changeQuantity: (state, action) => {
      const { id, qty } = action.payload;
      const item = state.items.find((cartItem) => cartItem.id === id);
      if (!item) return;
      if (qty <= 0) {
        state.items = state.items.filter((cartItem) => cartItem.id !== id);
      } else {
        item.qty = qty;
      }
      saveCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCart(state.items);
    },
  },
});

export const { addToCart, removeFromCart, changeQuantity, clearCart } =
  cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((count, item) => count + item.qty, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((total, item) => total + item.price * item.qty, 0);

export default cartSlice.reducer;
