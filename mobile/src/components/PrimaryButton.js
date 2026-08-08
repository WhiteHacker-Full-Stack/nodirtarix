import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { colors } from "../constants/theme";

export function PrimaryButton({ title, onPress, loading = false, variant = "primary", style, textStyle, disabled = false }) {
  const palette =
    variant === "secondary"
      ? { backgroundColor: colors.surface, borderColor: colors.border, textColor: colors.text }
      : { backgroundColor: colors.primary, borderColor: colors.primary, textColor: colors.white };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
          opacity: disabled || loading ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={palette.textColor} /> : <Text style={[styles.text, { color: palette.textColor }, textStyle]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  text: {
    fontSize: 15,
    fontWeight: "700",
  },
});
