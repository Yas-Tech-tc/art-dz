import { useRef } from "react";
import { ActivityIndicator, Animated, Pressable, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import AppText from "./AppText";
import { colors, radius } from "../theme";

export default function Button({ title, onPress, variant = "primary", disabled = false, loading = false, style }) {
  const scale = useRef(new Animated.Value(1)).current;
  const isPrimary = variant === "primary";
  const inactive = disabled || loading;

  const animateTo = (toValue) =>
    Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 0 }).start();

  function handlePress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress?.();
  }

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: inactive }}
        disabled={inactive}
        onPress={handlePress}
        onPressIn={() => animateTo(0.96)}
        onPressOut={() => animateTo(1)}
        style={[styles.base, isPrimary ? styles.primary : styles.outline, inactive && styles.inactive]}
      >
        {loading ? (
          <ActivityIndicator color={isPrimary ? colors.white : colors.night} />
        ) : (
          <AppText variant="bold" color={isPrimary ? colors.white : colors.night}>
            {title}
          </AppText>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, paddingHorizontal: 24, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  primary: { backgroundColor: colors.terracotta },
  outline: { borderWidth: 2, borderColor: colors.night },
  inactive: { opacity: 0.5 },
});