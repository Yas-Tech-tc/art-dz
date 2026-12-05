import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "../src/config";

export default function Index() {
  const [state, setState] = useState({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const response = await fetch(`${API_URL}/products?limit=3`);
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message ?? `Erreur ${response.status}`);
      setState({ status: "ok", total: body.data.total, names: body.data.items.map((p) => p.name) });
    } catch (error) {
      setState({ status: "error", message: error.message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Art DZ</Text>
      {state.status === "loading" && (
        <>
          <ActivityIndicator size="large" color="#B84A26" />
          <Text style={styles.hint}>Connexion à l'API (le premier appel peut durer une minute)...</Text>
        </>
      )}
      {state.status === "ok" && (
        <>
          <Text style={styles.ok}>API connectée : {state.total} produits</Text>
          {state.names.map((name) => (
            <Text key={name}>{name}</Text>
          ))}
        </>
      )}
      {state.status === "error" && (
        <>
          <Text style={styles.error}>{state.message}</Text>
          <Pressable onPress={load} style={styles.button}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24, backgroundColor: "#F7F1E8" },
  title: { fontSize: 32, color: "#1E2A4A", fontWeight: "700" },
  hint: { color: "#1E2A4A", textAlign: "center" },
  ok: { fontWeight: "700", color: "#5E6B3A" },
  error: { color: "#B84A26", fontWeight: "700", textAlign: "center" },
  button: { backgroundColor: "#B84A26", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999 },
  buttonText: { color: "#fff", fontWeight: "700" },
});