import DateTimePicker from "@react-native-community/datetimepicker";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { attendanceApi, groupsApi } from "../../api/client";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { StudentAttendanceRow } from "../../components/StudentAttendanceRow";
import { colors, spacing } from "../../constants/theme";
import { useNetwork } from "../../context/NetworkContext";
import { useCachedResource } from "../../hooks/useCachedResource";
import { fromApiDate, toApiDate } from "../../utils/date";
import { formatDate } from "../../utils/format";
import { isNetworkError } from "../../utils/network";

export function AttendanceScreen({ route }) {
  const { t } = useTranslation();
  const { isOnline, queueRequest } = useNetwork();
  const [selectedGroupId, setSelectedGroupId] = useState(route.params?.groupId || null);
  const [selectedDate, setSelectedDate] = useState(route.params?.date ? fromApiDate(route.params.date) : new Date());
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const groupsResource = useCachedResource({
    cacheKey: "attendance-groups",
    loader: groupsApi.getGroups,
    initialData: [],
  });

  useEffect(() => {
    if (!selectedGroupId && groupsResource.data.length) {
      setSelectedGroupId(groupsResource.data[0].id);
    }
  }, [groupsResource.data, selectedGroupId]);

  const attendanceResource = useCachedResource({
    cacheKey: `attendance-${selectedGroupId}-${toApiDate(selectedDate)}`,
    enabled: Boolean(selectedGroupId),
    loader: () => attendanceApi.getByGroup(selectedGroupId, toApiDate(selectedDate)),
    initialData: null,
  });

  useEffect(() => {
    if (attendanceResource.data?.students) {
      setStudents(attendanceResource.data.students);
    }
  }, [attendanceResource.data]);

  const selectedGroup = useMemo(
    () => groupsResource.data.find((group) => group.id === selectedGroupId) || null,
    [groupsResource.data, selectedGroupId]
  );

  const handleChangeStatus = (studentId, status) => {
    setStudents((current) =>
      current.map((student) => (student.student_id === studentId ? { ...student, status } : student))
    );
  };

  const handleMarkAllPresent = () => {
    setStudents((current) => current.map((student) => ({ ...student, status: "present" })));
  };

  const handleSave = async () => {
    if (!selectedGroupId) {
      return;
    }

    setSaving(true);
    setMessage("");
    const payload = {
      group_id: selectedGroupId,
      date: toApiDate(selectedDate),
      records: students.map((student) => ({
        student_id: student.student_id,
        status: student.status || "absent",
        note: student.note || "",
      })),
    };

    try {
      if (!isOnline) {
        await queueRequest({
          method: "post",
          url: "/attendance/mark-bulk/",
          data: payload,
        });
        setMessage(t("queuedSync"));
      } else {
        await attendanceApi.markBulk(payload);
        setMessage(t("attendanceSaved"));
      }
    } catch (error) {
      if (isNetworkError(error)) {
        await queueRequest({
          method: "post",
          url: "/attendance/mark-bulk/",
          data: payload,
        });
        setMessage(t("queuedSync"));
      } else {
        setMessage(t("saveError"));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      loading={groupsResource.loading || attendanceResource.loading}
      refreshing={attendanceResource.refreshing}
      onRefresh={attendanceResource.refresh}
    >
      <SectionTitle eyebrow={t("attendance")} title={t("attendanceTabTitle")} />

      <Card style={styles.controlsCard}>
        <Pressable onPress={() => setPickerVisible(true)} style={styles.selector}>
          <Text style={styles.selectorLabel}>{t("selectedGroup")}</Text>
          <Text style={styles.selectorValue}>{selectedGroup?.name || t("chooseGroup")}</Text>
        </Pressable>

        <Pressable onPress={() => setShowDatePicker(true)} style={styles.selector}>
          <Text style={styles.selectorLabel}>{t("selectedDate")}</Text>
          <Text style={styles.selectorValue}>{formatDate(selectedDate)}</Text>
        </Pressable>

        <View style={styles.buttonRow}>
          <PrimaryButton title={t("markAllPresent")} onPress={handleMarkAllPresent} variant="secondary" style={styles.flexButton} />
          <PrimaryButton title={t("save")} onPress={handleSave} loading={saving} style={styles.flexButton} />
        </View>

        {message ? <Text style={styles.message}>{message}</Text> : null}
      </Card>

      <Card style={styles.listCard}>
        <SectionTitle eyebrow={selectedGroup?.course_name || t("attendance")} title={selectedGroup?.name || t("students")} />
        {students.length ? (
          students.map((student) => (
            <StudentAttendanceRow
              key={student.student_id}
              student={student}
              onChangeStatus={(status) => handleChangeStatus(student.student_id, status)}
            />
          ))
        ) : (
          <EmptyState title={t("noStudents")} description={t("attendanceEmpty")} />
        )}
      </Card>

      {showDatePicker ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          onChange={(_event, nextDate) => {
            setShowDatePicker(false);
            if (nextDate) {
              setSelectedDate(nextDate);
            }
          }}
        />
      ) : null}

      <Modal visible={pickerVisible} transparent animationType="slide" onRequestClose={() => setPickerVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <SectionTitle eyebrow={t("groups")} title={t("chooseGroup")} />
            <ScrollView contentContainerStyle={styles.modalList}>
              {groupsResource.data.map((group) => (
                <Pressable
                  key={group.id}
                  onPress={() => {
                    setSelectedGroupId(group.id);
                    setPickerVisible(false);
                  }}
                  style={[
                    styles.groupOption,
                    group.id === selectedGroupId && styles.groupOptionActive,
                  ]}
                >
                  <Text style={styles.groupOptionTitle}>{group.name}</Text>
                  <Text style={styles.groupOptionSubtitle}>{group.course_name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <PrimaryButton title={t("close")} onPress={() => setPickerVisible(false)} variant="secondary" />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  controlsCard: {
    gap: spacing.md,
  },
  selector: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    padding: spacing.md,
    gap: 4,
  },
  selectorLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  selectorValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  flexButton: {
    flex: 1,
  },
  listCard: {
    gap: spacing.sm,
  },
  message: {
    color: colors.accent,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    maxHeight: "75%",
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalList: {
    gap: spacing.sm,
  },
  groupOption: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  groupOptionActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  groupOptionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  groupOptionSubtitle: {
    color: colors.textMuted,
  },
});
