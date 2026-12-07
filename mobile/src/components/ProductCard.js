import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import AppImage from "./AppImage";
import AppText from "./AppText";
import { selectFavoriteIds, toggleFavorite } from "../store/favoritesSlice";
import { colors, radius, spacing } from "../theme";
import { formatPrice } from "../utils/formatPrice";
import { getImages } from "../utils/images";

function ProductCard({ product, style }) {
  const dispatch = useDispatch();
  const favoriteIds = useSelector(selectFavoriteIds);
  const isFavorite = favoriteIds.includes(product.id);
  const coverUri = getImages(product)[0] ?? null;
  const outOfStock = Number(product.stock) <= 0;

  function handleToggleFavorite() {
    Haptics.selectionAsync().catch(() => {});
    dispatch(toggleFavorite(product.id));
  }

  return (
    <Pressable
      onPress={() => router.push(`/product/${product.id}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
      accessibilityRole="button"
      accessibilityLabel={product.name}
    >
      <View style={styles.imageWrap}>
        <AppImage uri={coverUri} alt={product.name} style={styles.image} />

        <Pressable
          onPress={handleToggleFavorite}
          hitSlop={8}
          style={styles.favBtn}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={18}
            color={isFavorite ? colors.terracotta : colors.night}
          />
        </Pressable>

        {outOfStock && (
          <View style={styles.badge}>
            <AppText variant="label" color={colors.white} style={styles.badgeText}>
              Épuisé
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.info}>
        {Boolean(product.category) && (
          <AppText variant="caption" color={colors.olive} numberOfLines={1}>
            {product.category}
          </AppText>
        )}
        <AppText variant="bold" numberOfLines={1} style={styles.name}>
          {product.name}
        </AppText>
        <AppText variant="bold" color={colors.terracotta}>
          {formatPrice(product.price)}
        </AppText>
      </View>
    </Pressable>
  );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  imageWrap: { position: "relative", width: "100%", aspectRatio: 1 },
  image: { width: "100%", height: "100%" },
  favBtn: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 253, 249, 0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.night,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  badgeText: { fontSize: 10 },
  info: { padding: 12, gap: 3 },
  name: { fontSize: 15, lineHeight: 20 },
});
