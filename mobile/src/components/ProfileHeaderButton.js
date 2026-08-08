import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";

import { colors } from "../constants/theme";

export function ProfileHeaderButton({ onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.button}>
      <MaterialCommunityIcons name="account-circle-outline" size={24} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 4,
  },
});
