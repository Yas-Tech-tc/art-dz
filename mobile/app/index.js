import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../src/components/AppText";
import AppImage from "../src/components/AppImage";
import Button from "../src/components/Button";
import ErrorState from "../src/components/ErrorState";
import Loader from "../src/components/Loader";
import Skeleton from "../src/components/Skeleton";
import { colors, radius } from "../src/theme";
import { formatPrice } from "../src/utils/formatPrice";
import { getImageUrl } from "../src/utils/images";

export default function DesignPreview() {
  const [loading, setLoading] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="label" color={colors.olive}>Fait main en Algérie</AppText>
        <AppText variant="display">
          L'artisanat algérien, <AppText variant="display" color={colors.terracotta}>porte après porte</AppText>
        </AppText>
        <AppText>Aperçu du design : polices, couleurs et composants de base.</AppText>
        <AppText variant="bold">{formatPrice(2500)}   {formatPrice(1234567)}</AppText>

        <Button title="Ajouter" onPress={() => {}} />
        <Button title="Voir le détail" variant="outline" onPress={() => {}} />
        <Button
          title="Chargement du bouton"
          loading={loading}
          onPress={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}
        />
        <Button title="Épuisé" disabled />

        <View style={styles.row}>
          <AppImage uri={getImageUrl("/images/products/test1.png")} alt="Test" style={styles.image} />
          <AppImage uri={null} alt="Sans image" style={styles.image} />
        </View>

        <Skeleton height={20} width="60%" />
        <Skeleton height={120} borderRadius={radius.md} />
        <Loader label="Chargement des produits..." />
        <ErrorState message="Impossible de joindre le serveur." onRetry={() => {}} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  content: { padding: 20, gap: 14 },
  row: { flexDirection: "row", gap: 12 },
  image: { flex: 1, aspectRatio: 1, borderRadius: radius.md, overflow: "hidden" },
});