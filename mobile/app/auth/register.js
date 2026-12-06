import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../../src/components/AppText";
import { colors } from "../../src/theme";

export default function RegisterScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="title">Inscription</AppText>
      <AppText color={colors.muted}>Formulaire d'inscription (Étape 8).</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12, backgroundColor: colors.sand },
});
