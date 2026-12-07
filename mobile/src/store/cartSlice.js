//cartSlice.js (Le panier)
//Il gère la liste des produits ajoutés au panier (id et quantity, limitée à 10 par article) et calcule le nombre total d'articles (selectCartCount) pour afficher la pastille rouge sur l'onglet Panier.
import { createSlice } from "@reduxjs/toolkit";

const MAX_QUANTITY = 10;
const isMongoId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    hydrateCart(state, action) {
      const saved = Array.isArray(action.payload) ? action.payload : [];
      state.items = saved.filter(
        (item) =>
          isMongoId(item?.id) &&
          Number.isInteger(item?.quantity) &&
          item.quantity >= 1 &&
          item.quantity <= MAX_QUANTITY
      );
    },
    addItem(state, action) {
      const { id, quantity } = action.payload;
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, MAX_QUANTITY);
      } else {
        state.items.push({ id, quantity: Math.min(quantity, MAX_QUANTITY) });
      }
    },
    removeItem(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    setQuantity(state, action) {
      const { id, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (item) item.quantity = Math.min(Math.max(quantity, 1), MAX_QUANTITY);
    },
    pruneInvalidItems(state, action) {
      const validIds = new Set(action.payload);
      state.items = state.items.filter((item) => validIds.has(item.id));
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { hydrateCart, addItem, removeItem, setQuantity, pruneInvalidItems, clearCart } =
  cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);

export default cartSlice.reducer;