import { configureStore, createSlice } from "@reduxjs/toolkit";

const savedCart = JSON.parse(localStorage.getItem("packmate_cart") || "[]");
const savedWishlist = JSON.parse(localStorage.getItem("packmate_wishlist") || "[]");

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: savedCart },
  reducers: {
    addToCart: (state, action) => {
      const p = action.payload;
      const existing = state.items.find(i => i.id === p.id && i.variantId === p.variantId);
      if (existing) existing.quantity += p.quantity || 1;
      else state.items.push({ ...p, quantity: p.quantity || 1 });
      localStorage.setItem("packmate_cart", JSON.stringify(state.items));
    },
    updateQty: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(i => i.id === id);
      if (item) item.quantity = Math.max(1, quantity);
      localStorage.setItem("packmate_cart", JSON.stringify(state.items));
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(i => i.id !== action.payload);
      localStorage.setItem("packmate_cart", JSON.stringify(state.items));
    },
    clearCart: state => {
      state.items = [];
      localStorage.setItem("packmate_cart", "[]");
    }
  }
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { items: savedWishlist },
  reducers: {
    toggleWishlist: (state, action) => {
      const exists = state.items.some(i => i.id === action.payload.id);
      state.items = exists ? state.items.filter(i => i.id !== action.payload.id) : [...state.items, action.payload];
      localStorage.setItem("packmate_wishlist", JSON.stringify(state.items));
    }
  }
});

export const { addToCart, updateQty, removeFromCart, clearCart } = cartSlice.actions;
export const { toggleWishlist } = wishlistSlice.actions;
export const store = configureStore({ reducer: { cart: cartSlice.reducer, wishlist: wishlistSlice.reducer } });