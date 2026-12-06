import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import { colors } from "../../src/theme";

export default function HomeTab() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="label" color={colors.olive}>Art DZ</AppText>
      <AppText variant="display">Accueil</AppText>
      <AppText color={colors.muted}>Collections et nouveautés (Étape 5).</AppText>
      <Button title="Tester un détail produit" onPress={() => router.push("/product/123")} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 14, justifyContent: "center", backgroundColor: colors.sand },
});
