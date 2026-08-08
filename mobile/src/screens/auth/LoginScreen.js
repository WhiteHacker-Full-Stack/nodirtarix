import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../../components/PrimaryButton";
import { TextField } from "../../components/TextField";
import { colors, spacing } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export function LoginScreen() {
  const { t } = useTranslation();
  const { signIn, signInWithBiometrics, biometricAvailable } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      await signIn(email, password);
    } catch (_error) {
      setError(t("loginError"));
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setBiometricLoading(true);
    setError("");

    try {
      await signInWithBiometrics();
    } catch (_error) {
      setError(t("biometricError"));
    } finally {
      setBiometricLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>NodirTarix CRM</Text>
          <Text style={styles.title}>{t("mobileLoginTitle")}</Text>
          <Text style={styles.subtitle}>{t("mobileLoginSubtitle")}</Text>
        </View>

        <View style={styles.card}>
          <TextField
            label={t("email")}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="teacher@example.com"
          />
          <TextField
            label={t("password")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PrimaryButton title={t("login")} onPress={handleLogin} loading={loading} />

          {biometricAvailable ? (
            <PrimaryButton
              title={t("biometricLogin")}
              onPress={handleBiometricLogin}
              loading={biometricLoading}
              variant="secondary"
              style={styles.biometricButton}
              textStyle={styles.biometricButtonText}
            />
          ) : null}

          {biometricAvailable ? (
            <View style={styles.helper}>
              <MaterialCommunityIcons name="fingerprint" size={18} color={colors.textMuted} />
              <Text style={styles.helperText}>{t("biometricHint")}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.xl,
  },
  hero: {
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "600",
  },
  biometricButton: {
    backgroundColor: colors.surfaceMuted,
  },
  biometricButtonText: {
    color: colors.text,
  },
  helper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
