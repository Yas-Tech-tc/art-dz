import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";

export default function AppImage({ uri, alt = "", style }) {
  const [failedUri, setFailedUri] = useState(null);

  if (!uri || failedUri === uri) {
    return (
      <View accessibilityLabel={alt} style={[styles.fallback, style]}>
        <View style={styles.diamond} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      alt={alt}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      onError={() => setFailedUri(uri)}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: "center", justifyContent: "center", backgroundColor: "rgba(224, 165, 38, 0.15)" },
  diamond: { width: 28, height: 28, borderWidth: 3, borderColor: "rgba(184, 74, 38, 0.5)", transform: [{ rotate: "45deg" }] },
});