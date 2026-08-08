import { StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { colors, spacing } from "../constants/theme";
import { useNetwork } from "../context/NetworkContext";

export function OfflineBanner() {
  const { t } = useTranslation();
  const { isOnline, queueSize } = useNetwork();

  if (isOnline && queueSize === 0) {
    return null;
  }

  return (
    <View style={[styles.banner, { backgroundColor: isOnline ? colors.accentSoft : colors.warningSoft }]}>
      <Text style={styles.title}>
        {isOnline ? t("syncPending") : t("offlineMode")}
      </Text>
      <Text style={styles.description}>
        {isOnline ? t("queuedItems", { count: queueSize }) : t("offlineDescription")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 18,
    padding: spacing.md,
    gap: 4,
  },
  title: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  description: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
