import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

import { dashboardApi } from "../../api/client";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { StatCard } from "../../components/StatCard";
import { StatusPill } from "../../components/StatusPill";
import { colors, spacing } from "../../constants/theme";
import { useCachedResource } from "../../hooks/useCachedResource";
import { formatCurrency, formatDate, formatTime, formatWeekday } from "../../utils/format";

export function DashboardScreen({ navigation }) {
  const { t } = useTranslation();
  const { data, loading, refresh, refreshing, fromCache } = useCachedResource({
    cacheKey: "dashboard",
    loader: dashboardApi.getDashboard,
    initialData: {
      today: { date: new Date().toISOString(), weekday: "monday", classes: [] },
      current_month: { total_expected: 0, teacher_share: 0, owner_share: 0, split_percentage: 50 },
      stats: { total_groups: 0, active_groups: 0, total_students: 0, active_students: 0 },
      new_leads_count: 0,
    },
  });

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <Screen loading={loading} refreshing={refreshing} onRefresh={refresh}>
      <SectionTitle
        eyebrow={fromCache ? t("cachedData") : t("dashboardEyebrow")}
        title={t("dashboardGreeting", {
          weekday: formatWeekday(data.today.weekday, t),
          date: formatDate(data.today.date),
        })}
      />

      <Card style={styles.card}>
        <SectionTitle eyebrow={t("todayClasses")} title={`${data.today.classes.length} ${t("classesCount")}`} />
        {data.today.classes.length ? (
          data.today.classes.map((classItem) => (
            <Pressable
              key={classItem.group_id}
              onPress={() =>
                navigation.navigate("AttendanceTab", {
                  screen: "AttendanceHome",
                  params: {
                    groupId: classItem.group_id,
                    groupName: classItem.group_name,
                    date: data.today.date,
                  },
                })
              }
              style={styles.classCard}
            >
              <View style={styles.classHeader}>
                <View style={styles.classMeta}>
                  <Text style={styles.classTime}>
                    {formatTime(classItem.start_time)} - {formatTime(classItem.end_time)}
                  </Text>
                  <Text style={styles.className}>{classItem.group_name}</Text>
                  <Text style={styles.classCourse}>{classItem.course_name}</Text>
                </View>
                <StatusPill
                  label={classItem.attendance_marked ? t("attendanceMarked") : t("attendancePending")}
                  tone={classItem.attendance_marked ? "success" : "warning"}
                />
              </View>
              <Text style={styles.classStudents}>
                {classItem.student_count} {t("studentsLabel")}
              </Text>
            </Pressable>
          ))
        ) : (
          <EmptyState title={t("noClassesToday")} description={t("noClassesTodayDescription")} />
        )}
      </Card>

      <View style={styles.statsRow}>
        <StatCard label={t("totalExpected")} value={formatCurrency(data.current_month.total_expected)} />
        <StatCard
          label={`${t("teacherShare")} (${data.current_month.split_percentage}%)`}
          value={formatCurrency(data.current_month.teacher_share)}
          tone="success"
        />
      </View>
      <View style={styles.statsRow}>
        <StatCard
          label={`${t("ownerShare")} (${100 - Number(data.current_month.split_percentage || 0)}%)`}
          value={formatCurrency(data.current_month.owner_share)}
          tone="warning"
        />
        <StatCard label={t("newLeads")} value={String(data.new_leads_count)} />
      </View>

      <Card style={styles.card}>
        <SectionTitle eyebrow={t("quickStats")} title={t("crmOverview")} />
        <View style={styles.grid}>
          <StatCard label={t("groups")} value={String(data.stats.total_groups)} />
          <StatCard label={t("activeGroups")} value={String(data.stats.active_groups)} />
          <StatCard label={t("students")} value={String(data.stats.total_students)} />
          <StatCard label={t("activeStudents")} value={String(data.stats.active_students)} />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  classCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  classHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  classMeta: {
    flex: 1,
    gap: 4,
  },
  classTime: {
    color: colors.accent,
    fontWeight: "700",
  },
  className: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  classCourse: {
    color: colors.textMuted,
  },
  classStudents: {
    color: colors.text,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
});
