import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

import { groupsApi } from "../../api/client";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { TextField } from "../../components/TextField";
import { colors, spacing } from "../../constants/theme";
import { useCachedResource } from "../../hooks/useCachedResource";
import { formatCurrency, formatTime } from "../../utils/format";

export function GroupsScreen({ navigation }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const { data, loading, refresh, refreshing } = useCachedResource({
    cacheKey: "groups",
    loader: groupsApi.getGroups,
    initialData: [],
  });

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return data;
    }

    return data.filter(
      (group) =>
        group.name.toLowerCase().includes(query) ||
        group.course_name.toLowerCase().includes(query)
    );
  }, [data, search]);

  return (
    <Screen loading={loading} refreshing={refreshing} onRefresh={refresh}>
      <SectionTitle eyebrow={t("groups")} title={t("groupsTabTitle")} />
      <TextField value={search} onChangeText={setSearch} placeholder={t("searchGroups")} />

      {filteredGroups.length ? (
        filteredGroups.map((group) => (
          <Pressable
            key={group.id}
            onPress={() => navigation.navigate("GroupDetail", { groupId: group.id, groupName: group.name })}
          >
            <Card style={styles.card}>
              <View style={styles.header}>
                <View style={styles.meta}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.courseName}>{group.course_name}</Text>
                </View>
                <Text style={styles.price}>{formatCurrency(group.monthly_price)}</Text>
              </View>

              <Text style={styles.schedule}>
                {group.days_of_week.join(", ")} • {formatTime(group.start_time)} - {formatTime(group.end_time)}
              </Text>
              <Text style={styles.footer}>
                {group.student_count} {t("studentsLabel")}
              </Text>
            </Card>
          </Pressable>
        ))
      ) : (
        <EmptyState title={t("noGroups")} description={t("noGroupsDescription")} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: 4,
  },
  groupName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  courseName: {
    color: colors.textMuted,
    fontSize: 14,
  },
  price: {
    color: colors.accent,
    fontWeight: "700",
  },
  schedule: {
    color: colors.textMuted,
    textTransform: "capitalize",
  },
  footer: {
    color: colors.text,
    fontWeight: "600",
  },
});
