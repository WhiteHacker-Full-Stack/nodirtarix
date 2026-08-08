import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { groupsApi } from "../../api/client";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { TextField } from "../../components/TextField";
import { colors, spacing } from "../../constants/theme";
import { useCachedResource } from "../../hooks/useCachedResource";
import { useNetwork } from "../../context/NetworkContext";
import { formatTime } from "../../utils/format";
import { isNetworkError } from "../../utils/network";

export function GroupDetailScreen({ route }) {
  const { t } = useTranslation();
  const { groupId } = route.params;
  const { isOnline, queueRequest } = useNetwork();
  const [studentSearch, setStudentSearch] = useState("");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [allStudents, setAllStudents] = useState([]);
  const [actionMessage, setActionMessage] = useState("");

  const groupResource = useCachedResource({
    cacheKey: `group-${groupId}`,
    loader: () => groupsApi.getGroup(groupId),
    initialData: null,
  });
  const studentsResource = useCachedResource({
    cacheKey: `group-${groupId}-students`,
    loader: () => groupsApi.getGroupStudents(groupId),
    initialData: [],
  });

  useEffect(() => {
    groupsApi.getStudents("").then(setAllStudents).catch(() => setAllStudents([]));
  }, [groupId]);

  const availableStudents = useMemo(() => {
    const enrolledIds = new Set(studentsResource.data.map((item) => item.student_id));
    const query = studentSearch.trim().toLowerCase();

    return allStudents.filter((student) => {
      if (enrolledIds.has(student.id)) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        `${student.first_name} ${student.last_name}`.toLowerCase().includes(query) ||
        (student.phone_primary || "").toLowerCase().includes(query)
      );
    });
  }, [allStudents, studentsResource.data, studentSearch]);

  const handleEnroll = async (student) => {
    setActionMessage("");

    try {
      if (!isOnline) {
        await queueRequest({
          method: "post",
          url: `/groups/${groupId}/enroll/`,
          data: { student_id: student.id },
        });
        studentsResource.setData((current) => [
          {
            id: `queued-${student.id}`,
            student_id: student.id,
            full_name: `${student.first_name} ${student.last_name}`.trim(),
            phone_primary: student.phone_primary,
            enrolled_at: new Date().toISOString(),
            is_active: true,
          },
          ...current,
        ]);
        setActionMessage(t("queuedSync"));
      } else {
        const response = await groupsApi.enrollStudent(groupId, student.id);
        studentsResource.setData((current) => [response, ...current]);
      }
      setPickerVisible(false);
    } catch (error) {
      if (isNetworkError(error)) {
        await queueRequest({
          method: "post",
          url: `/groups/${groupId}/enroll/`,
          data: { student_id: student.id },
        });
        setActionMessage(t("queuedSync"));
      } else {
        setActionMessage(t("saveError"));
      }
    }
  };

  const handleRemove = async (studentId) => {
    setActionMessage("");

    try {
      if (!isOnline) {
        await queueRequest({
          method: "delete",
          url: `/groups/${groupId}/unenroll/`,
          data: { student_id: studentId },
        });
        studentsResource.setData((current) => current.filter((item) => item.student_id !== studentId));
        setActionMessage(t("queuedSync"));
        return;
      }

      await groupsApi.unenrollStudent(groupId, studentId);
      studentsResource.setData((current) => current.filter((item) => item.student_id !== studentId));
    } catch (error) {
      if (isNetworkError(error)) {
        await queueRequest({
          method: "delete",
          url: `/groups/${groupId}/unenroll/`,
          data: { student_id: studentId },
        });
        studentsResource.setData((current) => current.filter((item) => item.student_id !== studentId));
        setActionMessage(t("queuedSync"));
      } else {
        setActionMessage(t("saveError"));
      }
    }
  };

  const group = groupResource.data;

  return (
    <Screen loading={groupResource.loading || studentsResource.loading} refreshing={studentsResource.refreshing} onRefresh={studentsResource.refresh}>
      {group ? (
        <Card style={styles.infoCard}>
          <SectionTitle eyebrow={group.course_name} title={group.name} />
          <Text style={styles.schedule}>
            {group.days_of_week.join(", ")} • {formatTime(group.start_time)} - {formatTime(group.end_time)}
          </Text>
          <Text style={styles.schedule}>{t("validUntil")}: {group.valid_until}</Text>
          <Text style={styles.schedule}>{t("studentsLabel")}: {studentsResource.data.length}</Text>
        </Card>
      ) : null}

      <Card style={styles.infoCard}>
        <SectionTitle
          eyebrow={t("students")}
          title={t("groupStudents")}
          right={<PrimaryButton title={t("addStudent")} onPress={() => setPickerVisible(true)} style={styles.inlineButton} />}
        />

        {actionMessage ? <Text style={styles.message}>{actionMessage}</Text> : null}

        {studentsResource.data.length ? (
          studentsResource.data.map((student) => (
            <View key={`${student.student_id}-${student.id}`} style={styles.studentRow}>
              <View style={styles.studentMeta}>
                <Text style={styles.studentName}>{student.full_name}</Text>
                {student.phone_primary ? <Text style={styles.studentPhone}>{student.phone_primary}</Text> : null}
              </View>
              <PrimaryButton
                title={t("remove")}
                onPress={() => handleRemove(student.student_id)}
                variant="secondary"
                style={styles.removeButton}
                textStyle={styles.removeButtonText}
              />
            </View>
          ))
        ) : (
          <EmptyState title={t("noStudents")} description={t("noStudentsDescription")} />
        )}
      </Card>

      <Modal visible={pickerVisible} transparent animationType="slide" onRequestClose={() => setPickerVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <SectionTitle eyebrow={t("students")} title={t("addStudent")} />
            <TextField value={studentSearch} onChangeText={setStudentSearch} placeholder={t("searchStudents")} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalList}>
              {availableStudents.map((student) => (
                <Pressable key={student.id} onPress={() => handleEnroll(student)} style={styles.optionRow}>
                  <Text style={styles.studentName}>{student.full_name || `${student.first_name} ${student.last_name}`}</Text>
                  <Text style={styles.studentPhone}>{student.phone_primary}</Text>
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
  infoCard: {
    gap: spacing.md,
  },
  schedule: {
    color: colors.textMuted,
    textTransform: "capitalize",
  },
  inlineButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  message: {
    color: colors.accent,
    fontWeight: "600",
  },
  studentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  studentMeta: {
    flex: 1,
    gap: 4,
  },
  studentName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  studentPhone: {
    color: colors.textMuted,
    fontSize: 13,
  },
  removeButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  removeButtonText: {
    color: colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    maxHeight: "80%",
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalList: {
    gap: spacing.sm,
  },
  optionRow: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
});
