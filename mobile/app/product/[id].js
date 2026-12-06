import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import AppText from "../../src/components/AppText";
import { colors } from "../../src/theme";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="title">Détail produit</AppText>
      <AppText color={colors.muted}>Identifiant reçu : {String(id ?? "")}</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12, backgroundColor: colors.sand },
});
