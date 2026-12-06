import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import { colors } from "../../src/theme";

export default function LoginScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="title">Connexion</AppText>
      <AppText color={colors.muted}>Formulaire de connexion (Étape 8).</AppText>
      <Button title="Créer un compte" variant="outline" onPress={() => router.push("/auth/register")} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12, backgroundColor: colors.sand },
});
