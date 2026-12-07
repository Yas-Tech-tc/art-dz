import { Alert, FlatList, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import AppImage from "../../src/components/AppImage";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import ErrorState from "../../src/components/ErrorState";
import Loader from "../../src/components/Loader";
import { useDeleteProductMutation, useGetProductsQuery } from "../../src/api/api";
import { selectIsAdmin } from "../../src/store/authSlice";
import { colors, radius } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";
import { formatPrice } from "../../src/utils/formatPrice";
import { getImages } from "../../src/utils/images";

export default function AdminScreen() {
  const isAdmin = useSelector(selectIsAdmin);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetProductsQuery({ limit: 100 });
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const items = data?.items ?? [];

  function confirmDelete(product) {
    Alert.alert(
      "Supprimer le produit",
      `Voulez-vous supprimer définitivement « ${product.name} » ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProduct(product.id).unwrap();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            } catch (err) {
              Alert.alert("Erreur", parseApiError(err).message);
            }
          },
        },
      ]
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.screen} edges={["bottom"]}>
        <View style={styles.center}>
          <ErrorState
            message="Accès réservé aux administrateurs."
            onRetry={() => router.replace("/(tabs)/profile")}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <View style={styles.topBar}>
        <View>
          <AppText variant="title">Catalogue ({items.length})</AppText>
          <AppText variant="caption" color={colors.muted}>
            Gérer les créations de la boutique
          </AppText>
        </View>
        <Button title="+ Ajouter" onPress={() => router.push("/admin/form")} />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <Loader label="Chargement du catalogue..." />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <ErrorState message={parseApiError(error).message} onRetry={refetch} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          renderItem={({ item }) => {
            const cover = getImages(item)[0] ?? null;
            return (
              <View style={styles.card}>
                <AppImage uri={cover} alt={item.name} style={styles.thumb} />

                <View style={styles.info}>
                  <AppText variant="bold" numberOfLines={1}>
                    {item.name}
                  </AppText>
                  <AppText variant="caption" color={colors.terracotta}>
                    {formatPrice(item.price)} • Stock : {item.stock ?? 0}
                  </AppText>
                  <View style={styles.tags}>
                    {item.featured && (
                      <AppText variant="caption" color={colors.olive}>
                        ★ Vedette
                      </AppText>
                    )}
                    {item.isNewArrival && (
                      <AppText variant="caption" color={colors.night}>
                        • Nouveauté
                      </AppText>
                    )}
                  </View>
                </View>

                <View style={styles.actions}>
                  <Pressable
                    onPress={() => router.push({ pathname: "/admin/form", params: { id: item.id } })}
                    hitSlop={8}
                    style={styles.iconBtn}
                    accessibilityLabel="Modifier"
                  >
                    <Ionicons name="create-outline" size={20} color={colors.night} />
                  </Pressable>
                  <Pressable
                    onPress={() => confirmDelete(item)}
                    disabled={isDeleting}
                    hitSlop={8}
                    style={styles.iconBtn}
                    accessibilityLabel="Supprimer"
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.terracotta} />
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  center: { flex: 1, justifyContent: "center", padding: 20 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.cream,
  },
  list: { padding: 20, gap: 12, paddingBottom: 32 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 64, height: 64, borderRadius: radius.sm, overflow: "hidden" },
  info: { flex: 1, gap: 2 },
  tags: { flexDirection: "row", gap: 8 },
  actions: { flexDirection: "row", gap: 6 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
});
