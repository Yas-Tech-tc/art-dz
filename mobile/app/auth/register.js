import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useDispatch } from "react-redux";
import AppText from "../../src/components/AppText";
import Button from "../../src/components/Button";
import ErrorState from "../../src/components/ErrorState";
import { useLoginMutation, useRegisterMutation } from "../../src/api/api";
import { setCredentials } from "../../src/store/authSlice";
import { colors, fonts, radius } from "../../src/theme";
import { parseApiError } from "../../src/utils/apiError";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");

  const [register, { isLoading: isRegistering, error: registerError }] = useRegisterMutation();
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();

  async function handleSubmit() {
    setLocalError("");
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      setLocalError("Le nom doit contenir entre 2 et 60 caractères.");
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setLocalError("Adresse e-mail invalide.");
      return;
    }
    if (password.length < 10) {
      setLocalError("Le mot de passe doit contenir au moins 10 caractères.");
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setLocalError("Le mot de passe doit contenir au moins une lettre et un chiffre.");
      return;
    }

    try {
      await register({ name: cleanName, email: cleanEmail, password }).unwrap();
      const session = await login({ email: cleanEmail, password }).unwrap();
      dispatch(setCredentials({ token: session.token, user: session.user }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (router.canGoBack()) router.back();
      else router.replace("/(tabs)/profile");
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  }

  const serverMessage = registerError ? parseApiError(registerError).message : "";
  const displayedError = localError || serverMessage;

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <AppText variant="label" color={colors.olive}>Nouveau membre</AppText>
            <AppText variant="display">Créer un compte</AppText>
            <AppText color={colors.muted}>
              Rejoignez Art DZ pour commander vos créations artisanales.
            </AppText>
          </View>

          {Boolean(displayedError) && <ErrorState message={displayedError} />}

          <View style={styles.form}>
            <View style={styles.field}>
              <AppText variant="caption">Nom complet</AppText>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Ex. Yasmine Benali"
                placeholderTextColor={colors.muted}
                autoCapitalize="words"
                textContentType="name"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <AppText variant="caption">Adresse e-mail</AppText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="exemple@domaine.dz"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <AppText variant="caption">Mot de passe</AppText>
              <View style={styles.passwordWrap}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="10 caractères min. (lettre + chiffre)"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPassword}
                  textContentType="newPassword"
                  style={styles.passwordInput}
                />
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
              <AppText variant="caption" color={colors.muted}>
                Minimum 10 caractères, incluant au moins une lettre et un chiffre.
              </AppText>
            </View>

            <Button
              title="S'inscrire"
              loading={isRegistering || isLoggingIn}
              onPress={handleSubmit}
            />
          </View>

          <View style={styles.footer}>
            <AppText color={colors.muted}>Déjà inscrit ?</AppText>
            <Pressable onPress={() => router.replace("/auth/login")}>
              <AppText variant="bold" color={colors.terracotta}>
                Se connecter
              </AppText>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  flex: { flex: 1 },
  content: { padding: 24, gap: 20 },
  header: { gap: 6 },
  form: {
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: { gap: 6 },
  input: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sand,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.night,
  },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sand,
    paddingHorizontal: 14,
    gap: 8,
  },
  passwordInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.night,
  },
  footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 4 },
});
