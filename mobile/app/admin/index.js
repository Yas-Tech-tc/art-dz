import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../../src/components/AppText";
import { colors } from "../../src/theme";

export default function AdminScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="title">Administration</AppText>
      <AppText color={colors.muted}>Gestion des produits (Étape 9).</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12, backgroundColor: colors.sand },
});
