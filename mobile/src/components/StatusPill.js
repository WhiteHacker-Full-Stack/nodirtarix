import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/theme";

export function StatusPill({ label, tone = "default" }) {
  const toneMap = {
    default: { backgroundColor: colors.surfaceMuted, color: colors.text },
    success: { backgroundColor: colors.successSoft, color: colors.success },
    warning: { backgroundColor: colors.warningSoft, color: colors.warning },
    danger: { backgroundColor: colors.dangerSoft, color: colors.danger },
    info: { backgroundColor: colors.accentSoft, color: colors.accent },
  };

  const selectedTone = toneMap[tone] || toneMap.default;

  return (
    <View style={[styles.pill, { backgroundColor: selectedTone.backgroundColor }]}>
      <Text style={[styles.label, { color: selectedTone.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
  },
});
