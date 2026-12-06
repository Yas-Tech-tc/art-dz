import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import { addItem, clearCart, selectCartCount } from "../../src/store/cartSlice";
import { colors } from "../../src/theme";

const DUMMY_ID = "507f1f77bcf86cd799439011";

export default function CartTab() {
  const dispatch = useDispatch();
  const count = useSelector(selectCartCount);

  return (
    <SafeAreaView style={styles.screen}>
      <AppText variant="display">Panier</AppText>
      <AppText color={colors.muted}>{count} article(s) dans le panier (Étape 7).</AppText>
      <Button title="Tester +1 au badge" onPress={() => dispatch(addItem({ id: DUMMY_ID, quantity: 1 }))} />
      {count > 0 && (
        <Button title="Vider" variant="outline" onPress={() => dispatch(clearCart())} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 14, justifyContent: "center", backgroundColor: colors.sand },
});
