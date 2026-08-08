import { StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { financeApi } from "../../api/client";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { StatCard } from "../../components/StatCard";
import { colors, spacing } from "../../constants/theme";
import { useCachedResource } from "../../hooks/useCachedResource";
import { moveMonth, toApiMonth } from "../../utils/date";
import { formatCurrency, formatMonth } from "../../utils/format";

export function FinanceScreen() {
  const { t } = useTranslation();
  const [selectedMonthDate, setSelectedMonthDate] = useState(new Date());
  const selectedMonth = toApiMonth(selectedMonthDate);

  const { data, loading, refresh, refreshing } = useCachedResource({
    cacheKey: `finance-${selectedMonth}`,
    loader: () => financeApi.getSummary(selectedMonth),
    initialData: {
      groups: [],
      total_expected: 0,
      teacher_share: 0,
      owner_share: 0,
      split_percentage: 50,
    },
  });

  return (
    <Screen loading={loading} refreshing={refreshing} onRefresh={refresh}>
      <SectionTitle
        eyebrow={t("finance")}
        title={t("financeTabTitle")}
        right={
          <View style={styles.monthSwitcher}>
            <PrimaryButton title="←" onPress={() => setSelectedMonthDate((current) => moveMonth(current, -1))} variant="secondary" style={styles.monthButton} />
            <PrimaryButton title="→" onPress={() => setSelectedMonthDate((current) => moveMonth(current, 1))} variant="secondary" style={styles.monthButton} />
          </View>
        }
      />

      <Card>
        <Text style={styles.monthLabel}>{formatMonth(selectedMonthDate)}</Text>
        <View style={styles.grid}>
          <StatCard label={t("totalExpected")} value={formatCurrency(data.total_expected)} />
          <StatCard label={`${t("teacherShare")} (${data.split_percentage}%)`} value={formatCurrency(data.teacher_share)} tone="success" />
        </View>
        <View style={styles.grid}>
          <StatCard label={`${t("ownerShare")} (${100 - Number(data.split_percentage || 0)}%)`} value={formatCurrency(data.owner_share)} tone="warning" />
        </View>
      </Card>

      <Card style={styles.groupsCard}>
        <SectionTitle eyebrow={t("groups")} title={t("financeBreakdown")} />
        {data.groups.length ? (
          data.groups.map((group) => (
            <View key={group.group_id} style={styles.groupRow}>
              <View style={styles.groupMeta}>
                <Text style={styles.groupName}>{group.group_name}</Text>
                <Text style={styles.groupCourse}>{group.course_name}</Text>
                <Text style={styles.groupStudents}>
                  {group.student_count} {t("studentsLabel")} • {formatCurrency(group.monthly_price)}
                </Text>
              </View>
              <Text style={styles.groupRevenue}>{formatCurrency(group.expected_revenue)}</Text>
            </View>
          ))
        ) : (
          <EmptyState title={t("noFinanceData")} description={t("noFinanceDescription")} />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthSwitcher: {
    flexDirection: "row",
    gap: 8,
  },
  monthButton: {
    minWidth: 48,
  },
  monthLabel: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  groupsCard: {
    gap: spacing.md,
  },
  groupRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  groupMeta: {
    flex: 1,
    gap: 4,
  },
  groupName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  groupCourse: {
    color: colors.textMuted,
  },
  groupStudents: {
    color: colors.textMuted,
    fontSize: 13,
  },
  groupRevenue: {
    color: colors.accent,
    fontWeight: "700",
    alignSelf: "center",
  },
});
