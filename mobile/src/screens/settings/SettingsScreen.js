import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { authApi } from "../../api/client";
import { Card } from "../../components/Card";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { TextField } from "../../components/TextField";
import { colors, spacing } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { setAppLanguage } from "../../i18n";

const LANGUAGES = [
  { code: "uz", label: "O'zbek" },
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" },
];

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { user, updateUser, signOut } = useAuth();
  const [profile, setProfile] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    email: user?.email || "",
    preferred_language: user?.preferred_language || "uz",
  });
  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_new_password: "",
  });
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const fullName = useMemo(() => `${profile.first_name} ${profile.last_name}`.trim(), [profile.first_name, profile.last_name]);

  const handleSaveProfile = async () => {
    try {
      const response = await authApi.updateProfile(profile);
      await updateUser(response);
      setMessage(t("profileSaved"));
    } catch (_error) {
      setMessage(t("saveError"));
    }
  };

  const handleChangePassword = async () => {
    if (passwords.new_password !== passwords.confirm_new_password) {
      setPasswordMessage(t("passwordMismatch"));
      return;
    }

    try {
      const response = await authApi.changePassword(passwords);
      setPasswordMessage(response.message || t("passwordUpdated"));
      setPasswords({
        current_password: "",
        new_password: "",
        confirm_new_password: "",
      });
    } catch (_error) {
      setPasswordMessage(t("saveError"));
    }
  };

  const handleLanguageChange = async (language) => {
    try {
      await setAppLanguage(language);
      const response = await authApi.updateProfile({ preferred_language: language });
      await updateUser(response);
      setProfile((current) => ({ ...current, preferred_language: language }));
    } catch (_error) {
      setMessage(t("saveError"));
    }
  };

  return (
    <Screen>
      <Card style={styles.card}>
        <SectionTitle eyebrow={t("settings")} title={fullName || t("settings")} />
        <Text style={styles.caption}>{profile.email}</Text>
      </Card>

      <Card style={styles.card}>
        <SectionTitle eyebrow={t("profileSection")} title={t("profileEdit")} />
        <TextField label={t("firstName")} value={profile.first_name} onChangeText={(first_name) => setProfile((current) => ({ ...current, first_name }))} />
        <TextField label={t("lastName")} value={profile.last_name} onChangeText={(last_name) => setProfile((current) => ({ ...current, last_name }))} />
        <TextField label={t("email")} value={profile.email} onChangeText={(email) => setProfile((current) => ({ ...current, email }))} autoCapitalize="none" />
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <PrimaryButton title={t("save")} onPress={handleSaveProfile} />
      </Card>

      <Card style={styles.card}>
        <SectionTitle eyebrow={t("language")} title={t("languageSwitch")} />
        <View style={styles.languageRow}>
          {LANGUAGES.map((language) => (
            <Pressable
              key={language.code}
              onPress={() => handleLanguageChange(language.code)}
              style={[
                styles.languageChip,
                i18n.language === language.code && styles.languageChipActive,
              ]}
            >
              <Text style={[styles.languageText, i18n.language === language.code && styles.languageTextActive]}>
                {language.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <SectionTitle eyebrow={t("security")} title={t("changePassword")} />
        <TextField
          label={t("currentPassword")}
          value={passwords.current_password}
          onChangeText={(current_password) => setPasswords((current) => ({ ...current, current_password }))}
          secureTextEntry
        />
        <TextField
          label={t("newPassword")}
          value={passwords.new_password}
          onChangeText={(new_password) => setPasswords((current) => ({ ...current, new_password }))}
          secureTextEntry
        />
        <TextField
          label={t("confirmPassword")}
          value={passwords.confirm_new_password}
          onChangeText={(confirm_new_password) => setPasswords((current) => ({ ...current, confirm_new_password }))}
          secureTextEntry
        />
        {passwordMessage ? <Text style={styles.message}>{passwordMessage}</Text> : null}
        <PrimaryButton title={t("save")} onPress={handleChangePassword} />
      </Card>

      <PrimaryButton title={t("logout")} onPress={signOut} variant="secondary" textStyle={styles.logoutText} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  caption: {
    color: colors.textMuted,
  },
  message: {
    color: colors.accent,
    fontWeight: "600",
  },
  languageRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  languageChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  languageChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  languageText: {
    color: colors.text,
    fontWeight: "700",
  },
  languageTextActive: {
    color: colors.white,
  },
  logoutText: {
    color: colors.danger,
  },
});
