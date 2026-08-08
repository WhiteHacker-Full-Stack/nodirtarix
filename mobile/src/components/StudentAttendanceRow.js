import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors, spacing } from "../constants/theme";

const STATUS_OPTIONS = [
  { value: "present", label: "Keldi", backgroundColor: colors.successSoft, color: colors.success },
  { value: "late", label: "Kech", backgroundColor: colors.warningSoft, color: colors.warning },
  { value: "absent", label: "Yo'q", backgroundColor: colors.dangerSoft, color: colors.danger },
];

export function StudentAttendanceRow({ student, onChangeStatus }) {
  return (
    <View style={styles.row}>
      <View style={styles.studentMeta}>
        <Text style={styles.name}>{student.student_name}</Text>
        {student.phone_primary ? <Text style={styles.phone}>{student.phone_primary}</Text> : null}
      </View>

      <View style={styles.actions}>
        {STATUS_OPTIONS.map((option) => {
          const selected = student.status === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => onChangeStatus(option.value)}
              style={[
                styles.statusButton,
                {
                  backgroundColor: selected ? option.backgroundColor : colors.surfaceMuted,
                  borderColor: selected ? option.color : colors.border,
                },
              ]}
            >
              <Text style={[styles.statusText, { color: selected ? option.color : colors.textMuted }]}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
  },
  studentMeta: {
    gap: 4,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  phone: {
    color: colors.textMuted,
    fontSize: 13,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  statusButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  statusText: {
    fontWeight: "700",
    fontSize: 13,
  },
});
