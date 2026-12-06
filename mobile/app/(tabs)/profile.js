import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import { colors } from "../../src/theme";

export default function ProfileTab() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="display">Profil</AppText>
      <AppText color={colors.muted}>Compte et accès administration (Étape 8).</AppText>
      <Button title="Connexion" onPress={() => router.push("/auth/login")} />
      <Button title="Administration" variant="outline" onPress={() => router.push("/admin")} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 14, justifyContent: "center", backgroundColor: colors.sand },
});
