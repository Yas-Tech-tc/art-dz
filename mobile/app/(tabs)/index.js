import { useEffect, useMemo } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useDispatch } from "react-redux";
import AppImage from "../../src/components/AppImage";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import ErrorState from "../../src/components/ErrorState";
import ProductCard from "../../src/components/ProductCard";
import ProductCardSkeleton from "../../src/components/ProductCardSkeleton";
import { useGetProductsQuery } from "../../src/api/api";
import { categories } from "../../src/data/categories";
import { pruneInvalidItems } from "../../src/store/cartSlice";
import { pruneInvalidFavorites } from "../../src/store/favoritesSlice";
import { colors, radius, spacing } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";
import { getImages } from "../../src/utils/images";

const getCategoryId = (item) => (typeof item === "string" ? item : item?.id ?? item?.value ?? "");
const getCategoryLabel = (item) => (typeof item === "string" ? item : item?.label ?? item?.name ?? item?.id ?? "");

export default function HomeTab() {
  const dispatch = useDispatch();
  const { data, isLoading, isFetching, isError, error, refetch } = useGetProductsQuery({ limit: 50 });

  const items = useMemo(() => data?.items ?? [], [data]);

  useEffect(() => {
    if (items.length > 0) {
      const validIds = items.map((p) => p.id);
      dispatch(pruneInvalidItems(validIds));
      dispatch(pruneInvalidFavorites(validIds));
    }
  }, [items, dispatch]);

  const featured = useMemo(() => {
    const flagged = items.filter((p) => p.featured);
    return (flagged.length > 0 ? flagged : items).slice(0, 4);
  }, [items]);

  const latest = useMemo(() => {
    const arrivals = items.filter((p) => p.isNewArrival);
    return (arrivals.length > 0 ? arrivals : items).slice(0, 6);
  }, [items]);

  const heroImage = useMemo(() => (items[0] ? getImages(items[0])[0] : null), [items]);
  const categoryList = Array.isArray(categories) ? categories : [];

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isFetching && !isLoading} onRefresh={refetch} tintColor={colors.terracotta} />
        }
      >
        <View style={styles.hero}>
          <AppText variant="label" color={colors.olive}>
            Fait main en Algérie
          </AppText>
          <AppText variant="display">
            L'artisanat algérien,{" "}
            <AppText variant="display" color={colors.terracotta}>
              porte après porte
            </AppText>
          </AppText>
          <AppText color={colors.muted}>
            Pièces uniques façonnées par nos artisans : céramique, tissage, dinanderie et bijoux traditionnels.
          </AppText>
          {heroImage && <AppImage uri={heroImage} alt="Artisanat Art DZ" style={styles.heroImage} />}
          <Button title="Explorer la boutique" onPress={() => router.push("/(tabs)/explore")} />
        </View>

        {categoryList.length > 0 && (
          <View style={styles.section}>
            <AppText variant="title">Catégories</AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {categoryList.map((cat) => {
                const id = getCategoryId(cat);
                const label = getCategoryLabel(cat);
                if (!id) return null;
                return (
                  <Pressable
                    key={id}
                    onPress={() => router.push({ pathname: "/(tabs)/explore", params: { category: id } })}
                    style={({ pressed }) => [styles.chip, pressed && { opacity: 0.75 }]}
                  >
                    <AppText variant="caption" color={colors.night}>
                      {label}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {isLoading ? (
          <View style={styles.grid}>
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </View>
        ) : isError ? (
          <ErrorState message={parseApiError(error).message} onRetry={refetch} />
        ) : (
          <>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AppText variant="title">Pièces vedettes</AppText>
                <Pressable onPress={() => router.push("/(tabs)/explore")}>
                  <AppText variant="caption" color={colors.terracotta}>
                    Tout voir
                  </AppText>
                </Pressable>
              </View>
              <View style={styles.grid}>
                {featured.map((product) => (
                  <View key={product.id} style={styles.gridItem}>
                    <ProductCard product={product} />
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <AppText variant="title">Nouveautés</AppText>
              <View style={styles.grid}>
                {latest.map((product) => (
                  <View key={product.id} style={styles.gridItem}>
                    <ProductCard product={product} />
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  content: { padding: 20, paddingBottom: 36, gap: spacing.lg },
  hero: {
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroImage: { width: "100%", height: 190, borderRadius: radius.md, marginVertical: 4 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  chips: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridItem: { width: "48%" },
});
