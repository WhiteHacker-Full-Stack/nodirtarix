import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { leadsApi } from "../../api/client";
import { Card } from "../../components/Card";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { TextField } from "../../components/TextField";
import { colors, spacing } from "../../constants/theme";
import { useNetwork } from "../../context/NetworkContext";
import { isNetworkError } from "../../utils/network";

const STATUSES = ["new", "contacted", "enrolled", "cancelled"];

export function LeadDetailScreen({ route }) {
  const { t } = useTranslation();
  const { isOnline, queueRequest } = useNetwork();
  const [lead, setLead] = useState(route.params.lead);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      if (!isOnline) {
        await queueRequest({
          method: "patch",
          url: `/leads/${lead.id}/`,
          data: {
            status: lead.status,
            notes: lead.notes || "",
          },
        });
        setMessage(t("queuedSync"));
      } else {
        await leadsApi.updateLead(lead.id, {
          status: lead.status,
          notes: lead.notes || "",
        });
        setMessage(t("leadSaved"));
      }
    } catch (error) {
      if (isNetworkError(error)) {
        await queueRequest({
          method: "patch",
          url: `/leads/${lead.id}/`,
          data: {
            status: lead.status,
            notes: lead.notes || "",
          },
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
    <Screen>
      <Card style={styles.card}>
        <SectionTitle eyebrow={lead.interested_course} title={lead.full_name} />
        <Text style={styles.meta}>{lead.phone}</Text>
        {lead.message ? <Text style={styles.note}>{lead.message}</Text> : null}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>{t("leadStatusLabel")}</Text>
        <View style={styles.statusRow}>
          {STATUSES.map((status) => (
            <Pressable
              key={status}
              onPress={() => setLead((current) => ({ ...current, status }))}
              style={[styles.statusChip, lead.status === status && styles.statusChipActive]}
            >
              <Text style={[styles.statusChipText, lead.status === status && styles.statusChipTextActive]}>
                {t(`leadStatus.${status}`)}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextField
          label={t("internalNotes")}
          value={lead.notes || ""}
          onChangeText={(notes) => setLead((current) => ({ ...current, notes }))}
          multiline
          placeholder={t("internalNotesPlaceholder")}
        />

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <PrimaryButton title={t("save")} onPress={handleSave} loading={saving} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  meta: {
    color: colors.text,
    fontWeight: "600",
  },
  note: {
    color: colors.textMuted,
    lineHeight: 22,
  },
  sectionLabel: {
    color: colors.text,
    fontWeight: "700",
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  statusChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  statusChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  statusChipText: {
    color: colors.textMuted,
    fontWeight: "700",
  },
  statusChipTextActive: {
    color: colors.white,
  },
  message: {
    color: colors.accent,
    fontWeight: "600",
  },
});
