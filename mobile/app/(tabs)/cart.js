import { useMemo, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import CartItemRow from "../../src/components/CartItemRow";
import ErrorState from "../../src/components/ErrorState";
import Loader from "../../src/components/Loader";
import { useGetProductsQuery } from "../../src/api/api";
import { selectIsAuthenticated } from "../../src/store/authSlice";
import {
  clearCart,
  removeItem,
  selectCartCount,
  selectCartItems,
  setQuantity,
} from "../../src/store/cartSlice";
import { addOrderAndSave } from "../../src/store/ordersSlice";
import { colors, radius } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";
import { formatPrice } from "../../src/utils/formatPrice";

export default function CartTab() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartCount = useSelector(selectCartCount);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [orderDone, setOrderDone] = useState(false);

  const { data, isLoading, isError, error, refetch } = useGetProductsQuery({ limit: 100 });

  const enrichedItems = useMemo(() => {
    const products = data?.items ?? [];
    const byId = new Map(products.map((p) => [p.id, p]));
    return cartItems
      .map((entry) => {
        const product = byId.get(entry.id);
        return product ? { product, quantity: entry.quantity } : null;
      })
      .filter(Boolean);
  }, [data, cartItems]);

  const totalAmount = useMemo(
    () => enrichedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [enrichedItems]
  );

  function handleClear() {
    Alert.alert("Vider le panier", "Supprimer tous les articles du panier ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Vider",
        style: "destructive",
        onPress: () => dispatch(clearCart()),
      },
    ]);
  }

  async function handleCheckout() {
    if (!isAuthenticated) {
      Alert.alert(
        "Connexion requise",
        "Connectez-vous à votre compte pour valider votre commande.",
        [
          { text: "Annuler", style: "cancel" },
          { text: "Se connecter", onPress: () => router.push("/auth/login") },
        ]
      );
      return;
    }

    const newOrder = {
      id: `CMD-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString("fr-DZ", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      items: enrichedItems.map(({ product, quantity }) => ({
        id: product.id,
        title: product.title || product.name,
        price: product.price,
        quantity,
      })),
      total: totalAmount,
      status: "En préparation",
    };

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await dispatch(addOrderAndSave(newOrder));
    dispatch(clearCart());
    setOrderDone(true);
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <AppText variant="display">Panier</AppText>
        {enrichedItems.length > 0 && (
          <Pressable onPress={handleClear} hitSlop={8}>
            <AppText variant="caption" color={colors.terracotta}>
              Tout vider
            </AppText>
          </Pressable>
        )}
      </View>

      {isLoading && cartItems.length > 0 ? (
        <View style={styles.centerBox}>
          <Loader label="Chargement du panier..." />
        </View>
      ) : isError && enrichedItems.length === 0 && cartItems.length > 0 ? (
        <View style={styles.centerBox}>
          <ErrorState message={parseApiError(error).message} onRetry={refetch} />
        </View>
      ) : orderDone && enrichedItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={[styles.iconCircle, { backgroundColor: "rgba(94, 107, 58, 0.15)" }]}>
            <Ionicons name="checkmark-circle-outline" size={34} color={colors.olive} />
          </View>
          <AppText variant="title" style={styles.centerText}>Commande enregistrée</AppText>
          <AppText color={colors.muted} style={styles.centerText}>
            Merci pour votre confiance envers nos artisans algériens. Retrouvez votre commande dans l'onglet Profil.
          </AppText>
          <Button
            title="Voir mes commandes"
            onPress={() => {
              setOrderDone(false);
              router.push("/(tabs)/profile");
            }}
          />
          <Pressable
            onPress={() => {
              setOrderDone(false);
              router.push("/(tabs)/explore");
            }}
            hitSlop={8}
          >
            <AppText variant="caption" color={colors.terracotta}>
              Continuer mes achats
            </AppText>
          </Pressable>
        </View>
      ) : enrichedItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.iconCircle}>
            <Ionicons name="bag-outline" size={30} color={colors.terracotta} />
          </View>
          <AppText variant="title" style={styles.centerText}>Votre panier est vide</AppText>
          <AppText color={colors.muted} style={styles.centerText}>
            Parcourez notre catalogue pour ajouter des créations artisanales.
          </AppText>
          <Button title="Explorer la boutique" onPress={() => router.push("/(tabs)/explore")} />
        </View>
      ) : (
        <>
          <FlatList
            data={enrichedItems}
            keyExtractor={(item) => String(item.product.id)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <CartItemRow
                product={item.product}
                quantity={item.quantity}
                onChangeQty={(qty) => dispatch(setQuantity({ id: item.product.id, quantity: qty }))}
                onRemove={() => dispatch(removeItem(item.product.id))}
              />
            )}
          />

          <View style={styles.summaryBar}>
            <View style={styles.totalRow}>
              <View>
                <AppText variant="caption" color={colors.muted}>
                  Total ({cartCount} article{cartCount > 1 ? "s" : ""})
                </AppText>
                <AppText variant="title" color={colors.night}>
                  {formatPrice(totalAmount)}
                </AppText>
              </View>

              <Button
                title="Valider la commande"
                onPress={handleCheckout}
                style={styles.checkoutBtn}
              />
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  centerBox: { flex: 1, justifyContent: "center", padding: 20 },
  emptyCard: {
    margin: 20,
    padding: 28,
    borderRadius: radius.lg,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: "rgba(184, 74, 38, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  centerText: { textAlign: "center" },
  listContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20, gap: 12 },
  summaryBar: {
    backgroundColor: colors.cream,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  totalRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  checkoutBtn: { flex: 1 },
});
