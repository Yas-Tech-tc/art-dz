import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../../src/components/AppText";
import { colors } from "../../src/theme";

export default function ExploreTab() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="display">Explorer</AppText>
      <AppText color={colors.muted}>Catalogue, recherche et filtres (Étape 5).</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 14, justifyContent: "center", backgroundColor: colors.sand },
});
