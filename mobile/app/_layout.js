import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif";
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { store, hydrateStore } from "../src/store/store";
import SessionCheck from "../src/components/SessionCheck";
import { colors, fonts } from "../src/theme";
import { loadOrders } from "../src/store/ordersSlice";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    YoungSerif_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof loadOrders === "function") {
      store.dispatch(loadOrders());
    }
    hydrateStore().finally(() => setHydrated(true));
  }, []);

  const ready = (fontsLoaded || fontsError) && hydrated;

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <StatusBar style="dark" />
        <SessionCheck />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.cream },
            headerTintColor: colors.night,
            headerTitleStyle: { fontFamily: fonts.display, fontSize: 18 },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.sand },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: "" }} />
          <Stack.Screen name="auth/login" options={{ title: "Connexion" }} />
          <Stack.Screen name="auth/register" options={{ title: "Inscription" }} />
          <Stack.Screen name="admin/index" options={{ title: "Administration" }} />
          <Stack.Screen name="admin/form" options={{ title: "Produit" }} />
        </Stack>
      </Provider>
    </SafeAreaProvider>
  );
}
