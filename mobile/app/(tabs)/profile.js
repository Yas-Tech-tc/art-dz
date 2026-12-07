import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import { api } from "../../src/api/api";
import {
  logout,
  selectCurrentUser,
  selectIsAdmin,
  selectIsAuthenticated,
} from "../../src/store/authSlice";
import { selectCartCount } from "../../src/store/cartSlice";
import { selectFavoriteIds } from "../../src/store/favoritesSlice";
import { colors, radius } from "../../src/theme";

export default function ProfileTab() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const isAdmin = useSelector(selectIsAdmin);
  const cartCount = useSelector(selectCartCount);
  const favCount = useSelector(selectFavoriteIds).length;

  function handleLogout() {
    Alert.alert("Déconnexion", "Voulez-vous vous déconnecter de votre compte ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Se déconnecter",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          dispatch(logout());
          dispatch(api.util.resetApiState());
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="display">Profil</AppText>

        {!isAuthenticated ? (
          <View style={styles.card}>
            <View style={styles.avatar}>
              <Ionicons name="person-outline" size={32} color={colors.terracotta} />
            </View>
            <AppText variant="title" style={styles.center}>Bienvenue sur Art DZ</AppText>
            <AppText color={colors.muted} style={styles.center}>
              Connectez-vous pour valider vos commandes ou gérer la boutique.
            </AppText>
            <Button title="Se connecter" onPress={() => router.push("/auth/login")} style={styles.fullBtn} />
            <Button
              title="Créer un compte"
              variant="outline"
              onPress={() => router.push("/auth/register")}
              style={styles.fullBtn}
            />
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.avatar}>
                <AppText variant="title" color={colors.terracotta}>
                  {(user?.name?.[0] ?? "A").toUpperCase()}
                </AppText>
              </View>

              <AppText variant="title" style={styles.center}>
                {user?.name ?? "Membre Art DZ"}
              </AppText>
              {Boolean(user?.email) && (
                <AppText color={colors.muted} style={styles.center}>
                  {user.email}
                </AppText>
              )}

              {isAdmin && (
                <View style={styles.adminBadge}>
                  <Ionicons name="shield-checkmark" size={14} color={colors.olive} />
                  <AppText variant="label" color={colors.olive}>
                    Administrateur
                  </AppText>
                </View>
              )}
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <AppText variant="title" color={colors.terracotta}>{favCount}</AppText>
                <AppText variant="caption" color={colors.muted}>Favoris</AppText>
              </View>
              <View style={styles.statBox}>
                <AppText variant="title" color={colors.night}>{cartCount}</AppText>
                <AppText variant="caption" color={colors.muted}>Dans le panier</AppText>
              </View>
            </View>

            {isAdmin && (
              <View style={styles.adminCard}>
                <AppText variant="bold">Gestion de la boutique</AppText>
                <AppText variant="caption" color={colors.muted}>
                  Ajouter, modifier ou supprimer des créations du catalogue.
                </AppText>
                <Button
                  title="Ouvrir l'administration"
                  onPress={() => router.push("/admin")}
                />
              </View>
            )}

            <Button title="Se déconnecter" variant="outline" onPress={handleLogout} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  content: { padding: 20, gap: 16 },
  card: {
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: 24,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: "rgba(184, 74, 38, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  center: { textAlign: "center" },
  fullBtn: { width: "100%", marginTop: 4 },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(94, 107, 58, 0.15)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginTop: 4,
  },
  statsRow: { flexDirection: "row", gap: 12 },
  statBox: {
    flex: 1,
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  adminCard: {
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
