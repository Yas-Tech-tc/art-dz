import { useCallback, useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import ErrorState from "../../src/components/ErrorState";
import ProductCard from "../../src/components/ProductCard";
import ProductCardSkeleton from "../../src/components/ProductCardSkeleton";
import { useGetProductsQuery } from "../../src/api/api";
import { selectFavoriteIds } from "../../src/store/favoritesSlice";
import { colors, radius } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";

export default function FavoritesTab() {
  const favoriteIds = useSelector(selectFavoriteIds);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetProductsQuery({ limit: 100 });

  const favoriteProducts = useMemo(() => {
    const items = data?.items ?? [];
    const byId = new Map(items.map((p) => [p.id, p]));
    return favoriteIds.map((id) => byId.get(id)).filter(Boolean);
  }, [data, favoriteIds]);

  const renderItem = useCallback(({ item }) => <ProductCard product={item} />, []);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <AppText variant="display">Favoris</AppText>
        <AppText variant="caption" color={colors.muted}>
          {favoriteProducts.length} pièce{favoriteProducts.length > 1 ? "s" : ""} enregistrée{favoriteProducts.length > 1 ? "s" : ""}
        </AppText>
      </View>

      {isLoading && favoriteIds.length > 0 ? (
        <View style={styles.skeletonGrid}>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </View>
      ) : isError && favoriteProducts.length === 0 ? (
        <View style={styles.centerBox}>
          <ErrorState message={parseApiError(error).message} onRetry={refetch} />
        </View>
      ) : favoriteProducts.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.iconCircle}>
            <Ionicons name="heart-outline" size={30} color={colors.terracotta} />
          </View>
          <AppText variant="title" style={styles.centerText}>Aucun favori pour l'instant</AppText>
          <AppText color={colors.muted} style={styles.centerText}>
            Touche le cœur sur une création artisanale pour la retrouver ici facilement.
          </AppText>
          <Button title="Découvrir la boutique" onPress={() => router.push("/(tabs)/explore")} />
        </View>
      ) : (
        <FlatList
          data={favoriteProducts}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
        />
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
  skeletonGrid: { flexDirection: "row", padding: 20, gap: 12 },
  centerBox: { padding: 20 },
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
  listContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32, gap: 12 },
  row: { gap: 12 },
});
