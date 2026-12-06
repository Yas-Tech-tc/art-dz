import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import { selectFavoriteIds } from "../../src/store/favoritesSlice";
import { colors } from "../../src/theme";

export default function FavoritesTab() {
  const count = useSelector(selectFavoriteIds).length;

  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="display">Favoris</AppText>
      <AppText color={colors.muted}>{count} article(s) enregistré(s) (Étape 7).</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 14, justifyContent: "center", backgroundColor: colors.sand },
});
