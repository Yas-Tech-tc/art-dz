// Il assemble tous les états de l'application et écoute chaque changement pour sauvegarder automatiquement le panier et les favoris dans AsyncStorage, et le token dans SecureStore. Au démarrage (hydrateStore), il recharge ces données et vérifie si le token n'est pas expiré.
import { configureStore } from "@reduxjs/toolkit";
import authReducer, { hydrateAuth } from "./authSlice";
import cartReducer, { hydrateCart } from "./cartSlice";
import favoritesReducer, { hydrateFavorites } from "./favoritesSlice";
import ordersReducer from "./ordersSlice";
import { api } from "../api/api";
import { loadJson, saveJson, loadToken, saveToken } from "../utils/storage";
import { isTokenExpired } from "../utils/token";

const CART_KEY = "artdz:cart";
const FAVORITES_KEY = "artdz:favorites";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    favorites: favoritesReducer,
    orders: ordersReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
});

// On n'écrit que lorsqu'un morceau a réellement changé.
let previous = store.getState();
store.subscribe(() => {
  const { cart, favorites, auth } = store.getState();
  if (cart !== previous.cart) saveJson(CART_KEY, cart.items);
  if (favorites !== previous.favorites) saveJson(FAVORITES_KEY, favorites.ids);
  if (auth.token !== previous.auth.token) saveToken(auth.token);
  previous = { ...previous, cart, favorites, auth };
});

// Chargement au démarrage : le rôle n'est jamais restauré, il est relu auprès du serveur.
export async function hydrateStore() {
  const [cart, favorites, token] = await Promise.all([
    loadJson(CART_KEY, []),
    loadJson(FAVORITES_KEY, []),
    loadToken(),
  ]);
  store.dispatch(hydrateCart(cart));
  store.dispatch(hydrateFavorites(favorites));
  if (token && !isTokenExpired(token)) store.dispatch(hydrateAuth(token));
  else if (token) saveToken(null);
}
