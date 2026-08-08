import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { crmApi } from "../api/client";
import { LeadDetailModal } from "../components/LeadDetailModal";
import { LeadFormModal } from "../components/LeadFormModal";
import { extractApiError } from "../utils/api";
import { formatTimeAgo } from "../utils/time";

const FILTERS = [
  { key: "all", labelKey: "all" },
  { key: "new", labelKey: "leadStatusNew" },
  { key: "contacted", labelKey: "leadStatusContacted" },
  { key: "enrolled", labelKey: "leadStatusEnrolled" },
  { key: "cancelled", labelKey: "leadStatusCancelled" }
];

const STATUS_BADGES = {
  new: "bg-amber-500/15 text-amber-300",
  contacted: "bg-cyan-500/15 text-cyan-300",
  enrolled: "bg-emerald-500/15 text-emerald-300",
  cancelled: "bg-rose-500/15 text-rose-300"
};

function updateLeadInList(leads, leadId, updater) {
  return leads.map((lead) => (lead.id === leadId ? { ...lead, ...updater } : lead));
}

function normalizePhoneSearch(phone) {
  return String(phone || "").replace(/\s/g, "");
}

export function LeadsPage() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [leads, setLeads] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [error, setError] = useState("");
  const [statusSaving, setStatusSaving] = useState(false);
  const [noteSaveState, setNoteSaveState] = useState("idle");
  const [noteDirty, setNoteDirty] = useState(false);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadLeads = async (filter = statusFilter, query = search) => {
    try {
      const data = await crmApi.getLeads({
        ...(filter !== "all" ? { status: filter } : {}),
        ...(query ? { search: query } : {})
      });
      setLeads(data);
      setError("");
    } catch (loadError) {
      setLeads([]);
      setError(extractApiError(loadError, t("leadsLoadError")));
    }
  };

  const loadGroups = async () => {
    try {
      const data = await crmApi.getGroups();
      setGroups(data);
    } catch (_error) {
      setGroups([]);
    }
  };

  useEffect(() => {
    loadLeads(statusFilter, search);
  }, [statusFilter, search]);

  useEffect(() => {
    loadGroups();
  }, []);

  useEffect(() => {
    if (!selectedLead || !noteDirty || noteSaveState === "saving") {
      return undefined;
    }

    const timeoutId = window.setTimeout(async () => {
      setNoteSaveState("saving");
      try {
        await crmApi.updateLead(selectedLead.id, {
          notes: selectedLead.notes
        });
        setNoteSaveState("saved");
        setNoteDirty(false);
      } catch (_error) {
        setNoteSaveState("idle");
      }
    }, 800);

    return () => window.clearTimeout(timeoutId);
  }, [selectedLead?.notes, noteDirty, noteSaveState]);

  const openLead = (lead) => {
    setSelectedLead(lead);
    setActionError("");
    setNoteSaveState("idle");
    setNoteDirty(false);
  };

  const handleCreateLead = async (payload) => {
    setCreateLoading(true);
    setCreateError("");

    try {
      await crmApi.createLead(payload);
      setIsCreateModalOpen(false);
      await loadLeads(statusFilter, search);
      window.dispatchEvent(new CustomEvent("leads:updated"));
    } catch (createLeadError) {
      setCreateError(extractApiError(createLeadError, t("leadCreateError")));
    } finally {
      setCreateLoading(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!selectedLead) {
      return;
    }

    setStatusSaving(true);
    setActionError("");

    try {
      await crmApi.updateLead(selectedLead.id, { status: nextStatus });
      setSelectedLead((current) => ({ ...current, status: nextStatus }));
      await loadLeads(statusFilter, search);
      if (statusFilter !== "all" && statusFilter !== nextStatus) {
        setSelectedLead(null);
      }
      window.dispatchEvent(new CustomEvent("leads:updated"));
    } catch (statusError) {
      setActionError(extractApiError(statusError, t("leadStatusUpdateError")));
    } finally {
      setStatusSaving(false);
    }
  };

  const handleNotesChange = (notes) => {
    setSelectedLead((current) => ({ ...current, notes }));
    setLeads((current) => updateLeadInList(current, selectedLead.id, { notes }));
    setNoteSaveState("idle");
    setNoteDirty(true);
  };

  const handleDelete = async (leadId) => {
    await crmApi.deleteLead(leadId);
    setSelectedLead(null);
    await loadLeads(statusFilter, search);
    window.dispatchEvent(new CustomEvent("leads:updated"));
  };

  const handleEnroll = async (groupId) => {
    if (!selectedLead) {
      return;
    }

    setEnrollLoading(true);
    setActionError("");

    try {
      const matchingStudents = await crmApi.getStudents(normalizePhoneSearch(selectedLead.phone));
      const existingStudent = matchingStudents.find(
        (student) => normalizePhoneSearch(student.phone_primary) === normalizePhoneSearch(selectedLead.phone)
      );
      const student =
        existingStudent ||
        (await crmApi.createStudent({
          first_name: selectedLead.first_name,
          last_name: selectedLead.last_name,
          phone_primary: selectedLead.phone,
          phone_secondary: ""
        }));

      await crmApi.enrollStudent(groupId, student.id);
      await crmApi.updateLead(selectedLead.id, { status: "enrolled" });

      const updatedLead = { ...selectedLead, status: "enrolled" };
      setSelectedLead(updatedLead);
      await loadLeads(statusFilter, search);
      if (statusFilter !== "all" && statusFilter !== "enrolled") {
        setSelectedLead(null);
      }
      window.dispatchEvent(new CustomEvent("leads:updated"));
    } catch (enrollError) {
      setActionError(extractApiError(enrollError, t("leadEnrollError")));
    } finally {
      setEnrollLoading(false);
    }
  };

  const emptyText =
    statusFilter === "all"
      ? t("leadsEmpty")
      : t("leadsFilterEmpty", { status: t(FILTERS.find((item) => item.key === statusFilter)?.labelKey || "leads") });

  return (
    <>
      <section className="space-y-6">
        <div className="glass-card flex flex-col gap-4 p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">{t("leads")}</h2>
              <p className="mt-2 text-sm text-slate-400">{t("leadsDescription")}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreateError("");
                setIsCreateModalOpen(true);
              }}
              className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white"
            >
              {t("addNew")}
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setStatusFilter(filter.key)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    statusFilter === filter.key ? "bg-brand-500 text-white" : "bg-white/5 text-slate-300"
                  }`}
                >
                  {t(filter.labelKey)}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
              placeholder={t("leadsSearchPlaceholder")}
            />
          </div>

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {leads.length ? (
            leads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => openLead(lead)}
                className="glass-card p-5 text-left shadow-panel transition hover:-translate-y-0.5 hover:border-white/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-medium text-white">{lead.full_name}</h3>
                    <p className="mt-1 text-sm text-slate-400">{lead.phone}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      STATUS_BADGES[lead.status] || "bg-white/10 text-slate-300"
                    }`}
                  >
                    {t(`leadStatus_${lead.status}`, lead.status_display)}
                  </span>
                </div>

                <p className="mt-4 text-slate-300">{lead.interested_course}</p>
                {lead.message ? <p className="mt-3 text-sm text-slate-400">{lead.message}</p> : null}
                <p className="mt-4 text-xs text-slate-500">{formatTimeAgo(lead.created_at, t)}</p>
              </button>
            ))
          ) : (
            <div className="glass-card p-8 text-center text-slate-400 md:col-span-2 xl:col-span-3">
              {emptyText}
            </div>
          )}
        </div>
      </section>

      {selectedLead ? (
        <LeadDetailModal
          lead={selectedLead}
          groups={groups}
          statusSaving={statusSaving}
          noteSaveState={noteSaveState}
          enrollLoading={enrollLoading}
          actionError={actionError}
          onClose={() => setSelectedLead(null)}
          onStatusChange={handleStatusChange}
          onNotesChange={handleNotesChange}
          onDelete={handleDelete}
          onEnroll={handleEnroll}
        />
      ) : null}

      {isCreateModalOpen ? (
        <LeadFormModal
          loading={createLoading}
          error={createError}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateLead}
        />
      ) : null}
    </>
  );
}
