//2. Il garde en mémoire le jeton JWT (token) et les infos de l'utilisateur connecté (user), sans jamais enregistrer le rôle sur le téléphone. Il fournit les actions setCredentials (connexion) et logout (déconnexion).
import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: { token: null, user: null },
  reducers: {
    hydrateAuth(state, action) {
      state.token = action.payload;
    },
    setCredentials(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    setUser(state, action) {
      state.user = action.payload;
    },
    logout(state) {
      state.token = null;
      state.user = null;
    },
  },
});

export const { hydrateAuth, setCredentials, setUser, logout } = authSlice.actions;

export const selectToken = (state) => state.auth.token;
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.token);
export const selectIsAdmin = (state) => state.auth.user?.role === "admin";

export default authSlice.reducer;