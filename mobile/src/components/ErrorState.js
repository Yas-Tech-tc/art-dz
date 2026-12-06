import { StyleSheet, View } from "react-native";
import AppText from "./AppText";
import Button from "./Button";
import { colors, radius } from "../theme";

export default function ErrorState({ message = "Une erreur est survenue.", onRetry }) {
  return (
    <View accessibilityRole="alert" style={styles.box}>
      <AppText variant="bold" color={colors.terracotta} style={styles.text}>{message}</AppText>
      {onRetry && <Button title="Réessayer" variant="outline" onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center", gap: 16, padding: 24, borderRadius: radius.md,
    borderWidth: 1, borderColor: "rgba(184, 74, 38, 0.4)", backgroundColor: colors.cream,
  },
  text: { textAlign: "center" },
});