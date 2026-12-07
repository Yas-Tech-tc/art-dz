import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import AppText from "../../src/components/AppText";
import ErrorState from "../../src/components/ErrorState";
import ProductCard from "../../src/components/ProductCard";
import ProductCardSkeleton from "../../src/components/ProductCardSkeleton";
import { useGetProductsQuery } from "../../src/api/api";
import { categories } from "../../src/data/categories";
import { colors, fonts, radius, spacing } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";

const PAGE_SIZE = 20;

const getCategoryId = (item) => (typeof item === "string" ? item : item?.id ?? item?.value ?? "");
const getCategoryLabel = (item) => (typeof item === "string" ? item : item?.label ?? item?.name ?? item?.id ?? "");

const SORT_OPTIONS = [
  { label: "Récents", value: "newest" },
  { label: "Prix ↑", value: "price-asc" },
  { label: "Prix ↓", value: "price-desc" },
];

export default function ExploreTab() {
  const params = useLocalSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (typeof params.category === "string") {
      setSelectedCategory(params.category);
      setPage(1);
    }
  }, [params.category]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    sort,
    ...(debouncedQuery ? { q: debouncedQuery } : {}),
    ...(selectedCategory ? { category: selectedCategory } : {}),
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useGetProductsQuery(queryParams);

  useEffect(() => {
    if (!data?.items) return;
    if (page === 1) {
      setProducts(data.items);
    } else {
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const next = data.items.filter((p) => !seen.has(p.id));
        return [...prev, ...next];
      });
    }
  }, [data, page]);

  const total = data?.total ?? 0;
  const hasMore = products.length < total;

  const handleLoadMore = useCallback(() => {
    if (!isFetching && hasMore) {
      setPage((prev) => prev + 1);
    }
  }, [isFetching, hasMore]);

  const handleSelectCategory = (catId) => {
    setSelectedCategory((prev) => (prev === catId ? "" : catId));
    setPage(1);
  };

  const handleSelectSort = (value) => {
    setSort(value);
    setPage(1);
  };

  const renderItem = useCallback(({ item }) => <ProductCard product={item} />, []);
  const categoryList = Array.isArray(categories) ? categories : [];

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <AppText variant="display">Explorer</AppText>
          {!isLoading && (
            <AppText variant="caption" color={colors.muted}>
              {total} pièce{total > 1 ? "s" : ""}
            </AppText>
          )}
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="Rechercher un produit, un artisan..."
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchInput.length > 0 && (
            <Pressable onPress={() => setSearchInput("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <Pressable
            onPress={() => handleSelectCategory("")}
            style={[styles.chip, selectedCategory === "" && styles.chipActive]}
          >
            <AppText variant="caption" color={selectedCategory === "" ? colors.white : colors.night}>
              Tout
            </AppText>
          </Pressable>

          {categoryList.map((cat) => {
            const id = getCategoryId(cat);
            const label = getCategoryLabel(cat);
            if (!id) return null;
            const active = selectedCategory === id;
            return (
              <Pressable
                key={id}
                onPress={() => handleSelectCategory(id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <AppText variant="caption" color={active ? colors.white : colors.night}>
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sortRow}>
          {SORT_OPTIONS.map((opt) => {
            const active = sort === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => handleSelectSort(opt.value)}
                style={[styles.sortBtn, active && styles.sortBtnActive]}
              >
                <AppText variant="caption" color={active ? colors.terracotta : colors.muted}>
                  {opt.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isLoading && page === 1 ? (
        <View style={styles.skeletonGrid}>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </View>
      ) : isError && products.length === 0 ? (
        <View style={styles.centerBox}>
          <ErrorState message={parseApiError(error).message} onRetry={refetch} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshing={isFetching && page === 1}
          onRefresh={() => {
            setPage(1);
            refetch();
          }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <AppText variant="bold">Aucun produit trouvé</AppText>
              <AppText color={colors.muted} style={styles.emptyText}>
                Essaie un autre mot-clé ou réinitialise les filtres.
              </AppText>
            </View>
          }
          ListFooterComponent={
            isFetching && page > 1 ? (
              <ActivityIndicator style={styles.footerLoader} color={colors.terracotta} />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, gap: 10 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    height: 44,
  },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.night },
  filterRow: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.night, borderColor: colors.night },
  sortRow: { flexDirection: "row", gap: 8 },
  sortBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.sm,
    backgroundColor: "transparent",
  },
  sortBtnActive: { backgroundColor: "rgba(184, 74, 38, 0.12)" },
  listContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32, gap: 12 },
  row: { gap: 12 },
  skeletonGrid: { flexDirection: "row", flexWrap: "wrap", padding: 20, gap: 12 },
  centerBox: { padding: 20 },
  emptyBox: { alignItems: "center", paddingVertical: 48, gap: 6 },
  emptyText: { textAlign: "center" },
  footerLoader: { marginVertical: 16 },
});
