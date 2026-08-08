import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../constants/theme";
import { Card } from "./Card";

export function StatCard({ label, value, tone = "default" }) {
  const toneMap = {
    default: colors.accentSoft,
    success: colors.successSoft,
    warning: colors.warningSoft,
  };

  return (
    <Card style={[styles.card, { backgroundColor: toneMap[tone] || colors.surface }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "700",
  },
});
