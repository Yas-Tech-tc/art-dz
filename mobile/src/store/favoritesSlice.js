//Il stocke la liste des identifiants MongoDB (ids) des produits aimés par l'utilisateur et permet de les ajouter ou retirer en un clic avec toggleFavorite.
import { createSlice } from "@reduxjs/toolkit";

const isMongoId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: { ids: [] },
  reducers: {
    hydrateFavorites(state, action) {
      const saved = Array.isArray(action.payload) ? action.payload : [];
      state.ids = saved.filter(isMongoId);
    },
    toggleFavorite(state, action) {
      const id = action.payload;
      if (state.ids.includes(id)) {
        state.ids = state.ids.filter((i) => i !== id);
      } else {
        state.ids.push(id);
      }
    },
    pruneInvalidFavorites(state, action) {
      const validIds = new Set(action.payload);
      state.ids = state.ids.filter((id) => validIds.has(id));
    },
  },
});

export const { hydrateFavorites, toggleFavorite, pruneInvalidFavorites } = favoritesSlice.actions;
export const selectFavoriteIds = (state) => state.favorites.ids;
export default favoritesSlice.reducer;