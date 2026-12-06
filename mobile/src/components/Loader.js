import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import AppText from "./AppText";
import { colors } from "../theme";

export default function Loader({ label = "Chargement..." }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(id);
  }, []);

  return (
    <View style={styles.box} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.terracotta} />
      <AppText variant="bold" style={styles.text}>{label}</AppText>
      {slow && (
        <AppText variant="caption" color={colors.muted} style={styles.text}>
          Le serveur se réveille, cela peut prendre jusqu'à une minute. Merci de patienter.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", gap: 8, padding: 32 },
  text: { textAlign: "center" },
});