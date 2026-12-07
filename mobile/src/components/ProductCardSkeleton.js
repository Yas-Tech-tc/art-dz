import { StyleSheet, View } from "react-native";
import Skeleton from "./Skeleton";
import { colors, radius } from "../theme";

export default function ProductCardSkeleton({ style }) {
  return (
    <View style={[styles.card, style]}>
      <Skeleton width="100%" height={160} borderRadius={0} />
      <View style={styles.info}>
        <Skeleton width="45%" height={12} />
        <Skeleton width="85%" height={16} />
        <Skeleton width="55%" height={16} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  info: { padding: 12, gap: 6 },
});
