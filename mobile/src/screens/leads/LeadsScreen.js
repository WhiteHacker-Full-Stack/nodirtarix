import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

import { leadsApi } from "../../api/client";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { StatusPill } from "../../components/StatusPill";
import { TextField } from "../../components/TextField";
import { colors, spacing } from "../../constants/theme";
import { useCachedResource } from "../../hooks/useCachedResource";
import { formatRelativeTime } from "../../utils/format";

const FILTERS = ["all", "new", "contacted", "enrolled", "cancelled"];

export function LeadsScreen({ navigation }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const { data, loading, refresh, refreshing } = useCachedResource({
    cacheKey: `leads-${filter}-${search}`,
    loader: () => leadsApi.getLeads({ status: filter, search }),
    initialData: [],
  });

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const filterLabels = useMemo(
    () => ({
      all: t("all"),
      new: t("leadStatus.new"),
      contacted: t("leadStatus.contacted"),
      enrolled: t("leadStatus.enrolled"),
      cancelled: t("leadStatus.cancelled"),
    }),
    [t]
  );

  return (
    <Screen loading={loading} refreshing={refreshing} onRefresh={refresh}>
      <SectionTitle eyebrow={t("leads")} title={t("leadsTabTitle")} />
      <TextField value={search} onChangeText={setSearch} placeholder={t("searchLeads")} />

      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.filterChip, item === filter && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, item === filter && styles.filterTextActive]}>{filterLabels[item]}</Text>
          </Pressable>
        ))}
      </View>

      {data.length ? (
        data.map((lead) => (
          <Pressable key={lead.id} onPress={() => navigation.navigate("LeadDetail", { leadId: lead.id, lead })}>
            <Card style={styles.leadCard}>
              <View style={styles.leadHeader}>
                <View style={styles.meta}>
                  <Text style={styles.name}>{lead.full_name}</Text>
                  <Text style={styles.course}>{lead.interested_course}</Text>
                </View>
                <StatusPill
                  label={lead.status_display}
                  tone={lead.status === "new" ? "warning" : lead.status === "enrolled" ? "success" : "info"}
                />
              </View>
              <Text style={styles.phone}>{lead.phone}</Text>
              {lead.message ? <Text style={styles.message}>{lead.message}</Text> : null}
              <Text style={styles.createdAt}>{formatRelativeTime(lead.created_at)}</Text>
            </Card>
          </Pressable>
        ))
      ) : (
        <EmptyState title={t("noLeads")} description={t("noLeadsDescription")} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
    fontWeight: "600",
  },
  filterTextActive: {
    color: colors.white,
  },
  leadCard: {
    gap: spacing.sm,
  },
  leadHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  course: {
    color: colors.accent,
    fontWeight: "600",
  },
  phone: {
    color: colors.text,
    fontWeight: "600",
  },
  message: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  createdAt: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
