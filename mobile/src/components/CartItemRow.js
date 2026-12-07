import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import AppImage from "./AppImage";
import AppText from "./AppText";
import { colors, radius } from "../theme";
import { formatPrice } from "../utils/formatPrice";
import { getImages } from "../utils/images";

export default function CartItemRow({ product, quantity, onChangeQty, onRemove }) {
  const coverUri = getImages(product)[0] ?? null;
  const maxQty = Math.min(Number(product.stock ?? 10), 10);

  function updateQty(next) {
    Haptics.selectionAsync().catch(() => {});
    onChangeQty(next);
  }

  function handleRemove() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onRemove();
  }

  return (
    <View style={styles.row}>
      <Pressable onPress={() => router.push(`/product/${product.id}`)}>
        <AppImage uri={coverUri} alt={product.name} style={styles.image} />
      </Pressable>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Pressable style={styles.titleWrap} onPress={() => router.push(`/product/${product.id}`)}>
            <AppText variant="bold" numberOfLines={2} style={styles.name}>
              {product.name}
            </AppText>
          </Pressable>
          <Pressable onPress={handleRemove} hitSlop={8} accessibilityLabel="Supprimer l'article">
            <Ionicons name="trash-outline" size={19} color={colors.muted} />
          </Pressable>
        </View>

        <AppText variant="bold" color={colors.terracotta}>
          {formatPrice(product.price * quantity)}
        </AppText>

        <View style={styles.qtyRow}>
          <View style={styles.qtyBox}>
            <Pressable
              onPress={() => updateQty(quantity - 1)}
              disabled={quantity <= 1}
              style={[styles.qtyBtn, quantity <= 1 && styles.disabled]}
            >
              <Ionicons name="remove" size={16} color={colors.night} />
            </Pressable>
            <AppText variant="bold" style={styles.qtyText}>{quantity}</AppText>
            <Pressable
              onPress={() => updateQty(quantity + 1)}
              disabled={quantity >= maxQty}
              style={[styles.qtyBtn, quantity >= maxQty && styles.disabled]}
            >
              <Ionicons name="add" size={16} color={colors.night} />
            </Pressable>
          </View>

          {quantity > 1 && (
            <AppText variant="caption" color={colors.muted}>
              {formatPrice(product.price)} / u
            </AppText>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: 88, height: 88, borderRadius: radius.sm, overflow: "hidden" },
  info: { flex: 1, justifyContent: "space-between", gap: 6 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  titleWrap: { flex: 1 },
  name: { fontSize: 15, lineHeight: 20 },
  qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.sand,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    height: 34,
    paddingHorizontal: 6,
  },
  qtyBtn: { width: 26, height: 26, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.35 },
  qtyText: { minWidth: 22, textAlign: "center", fontSize: 14 },
});
