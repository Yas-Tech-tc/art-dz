import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import ErrorState from "../../src/components/ErrorState";
import Loader from "../../src/components/Loader";
import {
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductMutation,
} from "../../src/api/api";
import { categories } from "../../src/data/categories";
import { selectIsAdmin } from "../../src/store/authSlice";
import { colors, fonts, radius } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";

const isMongoId = (v) => typeof v === "string" && /^[a-f0-9]{24}$/i.test(v);
const getCatId = (c) => (typeof c === "string" ? c : c?.id ?? "");
const getCatLabel = (c) => (typeof c === "string" ? c : c?.label ?? c?.name ?? c?.id ?? "");

export default function AdminProductFormScreen() {
  const isAdmin = useSelector(selectIsAdmin);
  const { id } = useLocalSearchParams();
  const editId = Array.isArray(id) ? id[0] : id;
  const isEditing = isMongoId(editId);

  const categoryList = Array.isArray(categories) ? categories : [];
  const defaultCat = categoryList[0] ? getCatId(categoryList[0]) : "";

  const { data: existing, isLoading: loadingProduct } = useGetProductByIdQuery(editId, {
    skip: !isEditing,
  });

  const [createProduct, { isLoading: creating, error: createErr }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating, error: updateErr }] = useUpdateProductMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(defaultCat);
  const [imageUrl, setImageUrl] = useState("");
  const [stock, setStock] = useState("1");
  const [materials, setMaterials] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [featured, setFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!existing) return;
    setName(existing.name ?? "");
    setDescription(existing.description ?? "");
    setPrice(String(existing.price ?? ""));
    setCategory(existing.category ?? defaultCat);
    setImageUrl(existing.imageUrl ?? "");
    setStock(String(existing.stock ?? 0));
    setMaterials(existing.materials ?? "");
    setDimensions(existing.dimensions ?? "");
    setFeatured(Boolean(existing.featured));
    setIsNewArrival(Boolean(existing.isNewArrival));
  }, [existing, defaultCat]);

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.screen} edges={["bottom"]}>
        <View style={styles.center}>
          <ErrorState message="Accès non autorisé." onRetry={() => router.replace("/(tabs)/profile")} />
        </View>
      </SafeAreaView>
    );
  }

  async function handleSave() {
    setLocalError("");
    const cleanName = name.trim();
    const numPrice = Number.parseInt(price, 10);
    const numStock = Number.parseInt(stock, 10);
    const cleanImg = imageUrl.trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      setLocalError("Le nom doit contenir entre 2 et 120 caractères.");
      return;
    }
    if (!Number.isInteger(numPrice) || numPrice < 0 || numPrice > 10_000_000) {
      setLocalError("Le prix doit être un entier positif (en DA).");
      return;
    }
    if (!category) {
      setLocalError("Veuillez choisir une catégorie.");
      return;
    }
    if (!Number.isInteger(numStock) || numStock < 0 || numStock > 100000) {
      setLocalError("Le stock doit être un entier positif ou nul.");
      return;
    }
    if (cleanImg && !cleanImg.startsWith("https://") && !/^\/(?!\/)/.test(cleanImg)) {
      setLocalError("L'image doit commencer par https:// ou / (ex. /images/products/...).");
      return;
    }

    const payload = {
      name: cleanName,
      description: description.trim(),
      price: numPrice,
      category,
      imageUrl: cleanImg,
      stock: numStock,
      materials: materials.trim(),
      dimensions: dimensions.trim(),
      featured,
      isNewArrival,
    };

    try {
      if (isEditing) {
        await updateProduct({ id: editId, ...payload }).unwrap();
      } else {
        await createProduct(payload).unwrap();
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.back();
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  }

  const apiErr = createErr || updateErr;
  const displayedError = localError || (apiErr ? parseApiError(apiErr).message : "");

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <Stack.Screen options={{ title: isEditing ? "Modifier le produit" : "Nouveau produit" }} />

      {isEditing && loadingProduct ? (
        <View style={styles.center}>
          <Loader label="Chargement du produit..." />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {Boolean(displayedError) && <ErrorState message={displayedError} />}

            <View style={styles.card}>
              <View style={styles.field}>
                <AppText variant="caption">Nom de la pièce *</AppText>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Ex. Vase en terre cuite de Kabylie"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.field, styles.flex]}>
                  <AppText variant="caption">Prix (DA) *</AppText>
                  <TextInput
                    value={price}
                    onChangeText={setPrice}
                    placeholder="4500"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    style={styles.input}
                  />
                </View>

                <View style={[styles.field, styles.flex]}>
                  <AppText variant="caption">Stock *</AppText>
                  <TextInput
                    value={stock}
                    onChangeText={setStock}
                    placeholder="5"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <AppText variant="caption">Catégorie *</AppText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                  {categoryList.map((cat) => {
                    const cid = getCatId(cat);
                    const active = category === cid;
                    return (
                      <Pressable
                        key={cid}
                        onPress={() => setCategory(cid)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <AppText variant="caption" color={active ? colors.white : colors.night}>
                          {getCatLabel(cat)}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.field}>
                <AppText variant="caption">URL de l'image principale</AppText>
                <TextInput
                  value={imageUrl}
                  onChangeText={setImageUrl}
                  placeholder="https://... ou /images/products/..."
                  placeholderTextColor={colors.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <AppText variant="caption">Description</AppText>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Histoire de la pièce, savoir-faire..."
                  placeholderTextColor={colors.muted}
                  multiline
                  numberOfLines={3}
                  style={[styles.input, styles.textArea]}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.field, styles.flex]}>
                  <AppText variant="caption">Matériaux</AppText>
                  <TextInput
                    value={materials}
                    onChangeText={setMaterials}
                    placeholder="Argile, cuivre..."
                    placeholderTextColor={colors.muted}
                    style={styles.input}
                  />
                </View>

                <View style={[styles.field, styles.flex]}>
                  <AppText variant="caption">Dimensions</AppText>
                  <TextInput
                    value={dimensions}
                    onChangeText={setDimensions}
                    placeholder="25 x 15 cm"
                    placeholderTextColor={colors.muted}
                    style={styles.input}
                  />
                </View>
                              </View>

              <View style={styles.switchRow}>
                <AppText>Pièce vedette (Accueil)</AppText>
                <Switch
                  value={featured}
                  onValueChange={setFeatured}
                  trackColor={{ true: colors.terracotta }}
                />
              </View>

              <View style={styles.switchRow}>
                <AppText>Nouveauté</AppText>
                <Switch
                  value={isNewArrival}
                  onValueChange={setIsNewArrival}
                  trackColor={{ true: colors.olive }}
                />
              </View>
            </View>

            <Button
              title={isEditing ? "Enregistrer les modifications" : "Créer le produit"}
              loadiNg={creating || updating}
              onPress={handleSave}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: "center", padding: 20 },
  content: { padding: 20, gap: 16, paddingBottom: 36 },
  card: {
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: { gap: 6 },
  row: { flexDirection: "row", gap: 12 },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sand,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.night,
  },
  textArea: { minHeight: 86, paddingTop: 12, textAlignVertical: "top" },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.sand,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.night, borderColor: colors.night },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 4,
  },
});

