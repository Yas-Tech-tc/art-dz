import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import ErrorState from "../../src/components/ErrorState";
import Loader from "../../src/components/Loader";
import ProductCard from "../../src/components/ProductCard";
import ProductGallery from "../../src/components/ProductGallery";
import { useGetProductByIdQuery, useGetProductsQuery } from "../../src/api/api";
import { categories } from "../../src/data/categories";
import { addItem, selectCartItems } from "../../src/store/cartSlice";
import { selectFavoriteIds, toggleFavorite } from "../../src/store/favoritesSlice";
import { colors, radius } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";
import { formatPrice } from "../../src/utils/formatPrice";
import { getImages } from "../../src/utils/images";

const isMongoId = (v) => typeof v === "string" && /^[a-f0-9]{24}$/i.test(v);

function getCategoryLabel(categoryId) {
  if (!categoryId || !Array.isArray(categories)) return categoryId ?? "";
  const found = categories.find((c) => (typeof c === "string" ? c === categoryId : c?.id === categoryId));
  if (!found) return categoryId;
  return typeof found === "string" ? found : found.label ?? found.name ?? categoryId;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const productId = Array.isArray(id) ? id[0] : id;
  const validId = isMongoId(productId);

  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const favoriteIds = useSelector(selectFavoriteIds);
  const cartItems = useSelector(selectCartItems);

  const { data: product, isLoading, isError, error, refetch } = useGetProductByIdQuery(productId, {
    skip: !validId,
  });

  const { data: relatedData } = useGetProductsQuery(
    { category: product?.category, limit: 6 },
    { skip: !product?.category }
  );

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
  }, [productId]);

  const images = useMemo(() => (product ? getImages(product) : []), [product]);
  const isFavorite = validId && favoriteIds.includes(productId);
  const inCartQty = cartItems.find((item) => item.id === productId)?.quantity ?? 0;
  const stock = Number(product?.stock ?? 0);
  const maxAddable = Math.max(0, Math.min(stock - inCartQty, 10 - inCartQty));
  const outOfStock = stock <= 0;

  const related = useMemo(
    () => (relatedData?.items ?? []).filter((p) => p.id !== productId).slice(0, 4),
    [relatedData, productId]
  );

  function handleFavorite() {
    if (!validId) return;
    Haptics.selectionAsync().catch(() => {});
    dispatch(toggleFavorite(productId));
  }

  function handleAdd() {
    if (!product || maxAddable <= 0) return;
    dispatch(addItem({ id: productId, quantity: Math.min(quantity, maxAddable) }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setQuantity(1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <Stack.Screen
        options={{
          title: product?.name ?? "Détail produit",
          headerRight: () =>
            validId ? (
              <Pressable onPress={handleFavorite} hitSlop={10} style={styles.favBtn}>
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={22}
                  color={isFavorite ? colors.terracotta : colors.night}
                />
              </Pressable>
            ) : null,
        }}
      />

      {!validId ? (
        <View style={styles.center}>
          <ErrorState message="Identifiant de produit invalide." onRetry={() => router.replace("/(tabs)/explore")} />
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <Loader label="Chargement de la pièce..." />
        </View>
      ) : isError || !product ? (
        <View style={styles.center}>
          <ErrorState message={parseApiError(error).message} onRetry={refetch} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scroll}>
            <ProductGallery images={images} alt={product.name} />

            <View style={styles.body}>
              <View style={styles.metaRow}>
                {Boolean(product.category) && (
                  <View style={styles.pill}>
                    <AppText variant="label" color={colors.olive}>
                      {getCategoryLabel(product.category)}
                    </AppText>
                  </View>
                )}
                <AppText variant="caption" color={outOfStock ? colors.terracotta : colors.olive}>
                  {outOfStock ? "Rupture de stock" : `${stock} en stock`}
                </AppText>
              </View>

              <AppText variant="display" style={styles.title}>{product.name}</AppText>
              <AppText variant="title" color={colors.terracotta}>{formatPrice(product.price)}</AppText>

              {inCartQty > 0 && (
                <AppText variant="caption" color={colors.olive}>
                  Déjà {inCartQty} exemplaire(s) dans votre panier
                </AppText>
              )}

              {Boolean(product.description) && (
                <View style={styles.box}>
                  <AppText variant="bold">Description</AppText>
                  <AppText color={colors.muted}>{product.description}</AppText>
                </View>
              )}

              {(Boolean(product.materials) || Boolean(product.dimensions)) && (
                <View style={styles.box}>
                  <AppText variant="bold">Caractéristiques</AppText>
                  {Boolean(product.materials) && (
                    <View style={styles.specRow}>
                      <AppText variant="caption" color={colors.muted}>Matériaux</AppText>
                      <AppText variant="bold">{product.materials}</AppText>
                    </View>
                  )}
                  {Boolean(product.dimensions) && (
                    <View style={styles.specRow}>
                      <AppText variant="caption" color={colors.muted}>Dimensions</AppText>
                      <AppText variant="bold">{product.dimensions}</AppText>
                    </View>
                  )}
                </View>
              )}

              {related.length > 0 && (
                <View style={styles.related}>
                  <AppText variant="title">Dans la même catégorie</AppText>
                  <View style={styles.grid}>
                    {related.map((item) => (
                      <View key={item.id} style={styles.gridItem}>
                        <ProductCard product={item} />
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            {!outOfStock && maxAddable > 0 && (
              <View style={styles.qtyBox}>
                <Pressable
                  onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  style={[styles.qtyBtn, quantity <= 1 && styles.disabled]}
                >
                  <Ionicons name="remove" size={18} color={colors.night} />
                </Pressable>
                <AppText variant="bold" style={styles.qtyText}>{quantity}</AppText>
                <Pressable
                  onPress={() => setQuantity((q) => Math.min(maxAddable, q + 1))}
                  disabled={quantity >= maxAddable}
                  style={[styles.qtyBtn, quantity >= maxAddable && styles.disabled]}
                >
                  <Ionicons name="add" size={18} color={colors.night} />
                </Pressable>
              </View>
            )}

            <Button
              title={
                outOfStock
                  ? "Produit épuisé"
                  : maxAddable <= 0
                  ? "Quantité max atteinte"
                  : added
                  ? "Ajouté au panier ✓"
                  : `Ajouter • ${formatPrice(product.price * quantity)}`
              }
              disabled={outOfStock || maxAddable <= 0}
              onPress={handleAdd}
              style={styles.addBtn}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  center: { flex: 1, justifyContent: "center", padding: 24 },
  favBtn: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: colors.sand, alignItems: "center", justifyContent: "center" },
  scroll: { paddingBottom: 28 },
  body: { padding: 20, gap: 14 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pill: { backgroundColor: "rgba(94, 107, 58, 0.14)", paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.pill },
  title: { fontSize: 28, lineHeight: 34 },
  box: { backgroundColor: colors.cream, borderRadius: radius.md, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.border },
  specRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 4 },
  related: { marginTop: 8, gap: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridItem: { width: "48%" },
  bottomBar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingTop: 12, backgroundColor: colors.cream, borderTopWidth: 1, borderTopColor: colors.border },
  qtyBox: { flexDirection: "row", alignItems: "center", backgroundColor: colors.sand, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, height: 48, paddingHorizontal: 8 },
  qtyBtn: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.35 },
  qtyText: { minWidth: 24, textAlign: "center" },
  addBtn: { flex: 1 },
});