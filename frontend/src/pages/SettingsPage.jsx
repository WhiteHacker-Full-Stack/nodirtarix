import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { authApi, crmApi } from "../api/client";
import { PhoneInput } from "../components/PhoneInput";
import { PriceInput } from "../components/PriceInput";
import { extractApiError } from "../utils/api";

const LANDING_PREVIEW_URL = import.meta.env.VITE_LANDING_PREVIEW_URL || "http://localhost:5174";

const LANGUAGE_OPTIONS = [
  { code: "uz", label: "O'zbek" },
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" }
];

const CMS_TABS = [
  { key: "branding", label: "brandingTab" },
  { key: "hero", label: "heroTab" },
  { key: "stats", label: "statsTab" },
  { key: "courses", label: "coursesTab" },
  { key: "why_us", label: "whyUsTab" },
  { key: "teacher", label: "teacherTab" },
  { key: "achievements", label: "achievementsTab" },
  { key: "location", label: "locationTab" },
  { key: "footer", label: "footerTab" },
  { key: "seo", label: "seoTab" }
];

const defaultLandingContent = {
  branding: {
    site_name: "NodirTarix",
    logo_url: ""
  },
  hero: {
    title: "NodirTarix bilan natijaga yo'naltirilgan ta'lim",
    subtitle: "Tarix, ingliz tili va aniq fanlar bo'yicha tizimli tayyorgarlik kurslari.",
    cta_text: "Darsga yozilish"
  },
  stats: [{ label: "Bitiruvchilar", value: "500+" }],
  courses: [{ name: "", description: "", duration: "", price: "", image_url: "" }],
  why_us: [{ title: "", description: "", icon: "" }],
  teacher: { name: "", title: "", bio: "", photo_url: "", experience_years: 0 },
  achievements: [{ title: "", description: "", image_url: "", student_name: "" }],
  location: { address: "", map_embed_url: "", phone: "", working_hours: "" },
  footer: { description: "", social_links: {} },
  seo: {
    meta_title: "NodirTarix o'quv markazi",
    meta_description: "Tarix, ingliz tili va aniq fanlar bo'yicha zamonaviy ta'lim markazi.",
    og_image_url: ""
  }
};

const createStat = () => ({ label: "", value: "" });
const createCourse = () => ({ name: "", description: "", duration: "", price: "", image_url: "" });
const createWhyUs = () => ({ title: "", description: "", icon: "" });
const createAchievement = () => ({ title: "", description: "", image_url: "", student_name: "" });

function SectionCard({ title, description, children, actions }) {
  return (
    <section className="glass-card rounded-[2rem] p-6 md:p-7">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          {description ? <p className="mt-2 max-w-3xl text-sm text-slate-300">{description}</p> : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      {children}
    </label>
  );
}

function inputClassName() {
  return "w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-brand-500";
}

function textareaClassName() {
  return "min-h-32 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-brand-500";
}

function getSocialLinkRows(socialLinks) {
  const entries = Object.entries(socialLinks || {});
  return entries.length ? entries : [["", ""]];
}

function buildSocialLinksObject(rows) {
  return rows.reduce((result, [key, value]) => {
    if (key.trim() && value.trim()) {
      result[key.trim()] = value.trim();
    }
    return result;
  }, {});
}

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [financeSettings, setFinanceSettings] = useState({ split_percentage: 50, owner_percentage: 50 });
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    preferred_language: "uz"
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_new_password: ""
  });
  const [activeTab, setActiveTab] = useState("hero");
  const [cmsDraft, setCmsDraft] = useState(defaultLandingContent);
  const [cmsPublished, setCmsPublished] = useState(defaultLandingContent);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const [splitStatus, setSplitStatus] = useState("");
  const [profileStatus, setProfileStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");
  const [languageStatus, setLanguageStatus] = useState("");
  const [cmsStatus, setCmsStatus] = useState("");
  const [cmsError, setCmsError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [uploadingPath, setUploadingPath] = useState("");
  const [footerLinkRows, setFooterLinkRows] = useState([["", ""]]);
  const lastSavedDraftRef = useRef("");
  const cmsReadyRef = useRef(false);

  useEffect(() => {
    const loadPage = async () => {
      try {
        const [settingsResponse, profileResponse, cmsResponse] = await Promise.all([
          crmApi.getSettings(),
          authApi.profile(),
          crmApi.getLandingContent()
        ]);

        const draftContent = cmsResponse.draft_content || cmsResponse.content || defaultLandingContent;
        setFinanceSettings(settingsResponse);
        setProfile({
          first_name: profileResponse.first_name || "",
          last_name: profileResponse.last_name || "",
          email: profileResponse.email || "",
          phone: profileResponse.phone || "",
          preferred_language: profileResponse.preferred_language || "uz"
        });
        setCmsDraft(draftContent);
        setCmsPublished(cmsResponse.content || defaultLandingContent);
        setFooterLinkRows(getSocialLinkRows(draftContent.footer?.social_links));
        setHasUnpublishedChanges(Boolean(cmsResponse.has_unpublished_changes));
        lastSavedDraftRef.current = JSON.stringify(draftContent);
        cmsReadyRef.current = true;
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, []);

  const serializedDraft = useMemo(() => JSON.stringify(cmsDraft), [cmsDraft]);

  useEffect(() => {
    if (!cmsReadyRef.current || serializedDraft === lastSavedDraftRef.current) {
      return undefined;
    }

    setCmsStatus(t("draftSaving"));
    setCmsError("");

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await crmApi.updateLandingContent({ draft_content: cmsDraft });
        lastSavedDraftRef.current = JSON.stringify(response.draft_content);
        setCmsDraft(response.draft_content);
        setCmsPublished(response.content);
        setHasUnpublishedChanges(Boolean(response.has_unpublished_changes));
        setCmsStatus(t("draftSaved"));
      } catch (error) {
        setCmsStatus("");
        setCmsError(extractApiError(error, t("saveError")));
      }
    }, 900);

    return () => window.clearTimeout(timeoutId);
  }, [cmsDraft, serializedDraft, t]);

  const handleSplitChange = (value) => {
    const nextValue = Number.isNaN(Number(value)) ? 0 : Math.min(100, Math.max(0, Number(value)));
    setFinanceSettings((current) => ({
      ...current,
      split_percentage: nextValue,
      owner_percentage: 100 - nextValue
    }));
  };

  const handleSaveSplit = async () => {
    try {
      const response = await crmApi.updateSettings({ split_percentage: financeSettings.split_percentage });
      setFinanceSettings(response);
      setSplitStatus(t("settingsSaved"));
    } catch (error) {
      setSplitStatus(extractApiError(error, t("saveError")));
    }
  };

  const handleSaveProfile = async () => {
    try {
      const response = await authApi.updateProfile(profile);
      setProfile((current) => ({ ...current, ...response }));
      setProfileStatus(t("profileSaved"));
    } catch (error) {
      setProfileStatus(extractApiError(error, t("saveError")));
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_new_password) {
      setPasswordStatus(t("passwordMismatch"));
      return;
    }

    try {
      const response = await authApi.changePassword(passwordForm);
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_new_password: ""
      });
      setPasswordStatus(response.message || t("passwordChanged"));
    } catch (error) {
      setPasswordStatus(extractApiError(error, t("saveError")));
    }
  };

  const handleLanguageChange = async (language) => {
    try {
      await i18n.changeLanguage(language);
      localStorage.setItem("language", language);
      const response = await authApi.updateProfile({ preferred_language: language });
      setProfile((current) => ({ ...current, preferred_language: response.preferred_language || language }));
      setLanguageStatus(t("languageSaved"));
    } catch (error) {
      setLanguageStatus(extractApiError(error, t("saveError")));
    }
  };

  const updateDraftSection = (section, field, value) => {
    setCmsDraft((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value
      }
    }));
  };

  const updateDraftListItem = (section, index, field, value) => {
    setCmsDraft((current) => ({
      ...current,
      [section]: current[section].map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value
            }
          : item
      )
    }));
  };

  const addDraftListItem = (section, factory) => {
    setCmsDraft((current) => ({
      ...current,
      [section]: [...current[section], factory()]
    }));
  };

  const removeDraftListItem = (section, index) => {
    setCmsDraft((current) => ({
      ...current,
      [section]: current[section].filter((_, itemIndex) => itemIndex !== index)
    }));
  };

  const moveDraftListItem = (section, index, direction) => {
    setCmsDraft((current) => {
      const nextItems = [...current[section]];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= nextItems.length) {
        return current;
      }
      [nextItems[index], nextItems[targetIndex]] = [nextItems[targetIndex], nextItems[index]];
      return {
        ...current,
        [section]: nextItems
      };
    });
  };

  const updateFooterSocialLink = (index, nextKey, nextValue) => {
    const updatedEntries = footerLinkRows.map(([key, value], entryIndex) =>
      entryIndex === index ? [nextKey, nextValue] : [key, value]
    );
    const nextSocialLinks = buildSocialLinksObject(updatedEntries);

    setFooterLinkRows(updatedEntries);

    setCmsDraft((current) => ({
      ...current,
      footer: {
        ...current.footer,
        social_links: nextSocialLinks
      }
    }));
  };

  const addFooterSocialLink = () => {
    setFooterLinkRows((current) => [...current, ["", ""]]);
  };

  const removeFooterSocialLink = (index) => {
    const nextRows = footerLinkRows.filter((_, entryIndex) => entryIndex !== index);
    const normalizedRows = nextRows.length ? nextRows : [["", ""]];
    const nextSocialLinks = buildSocialLinksObject(normalizedRows);

    setFooterLinkRows(normalizedRows);

    setCmsDraft((current) => ({
      ...current,
      footer: {
        ...current.footer,
        social_links: nextSocialLinks
      }
    }));
  };

  const handleUpload = async ({ file, section, index = null, field, folder }) => {
    if (!file) {
      return;
    }

    const pathKey = `${section}-${index ?? "single"}-${field}`;
    setUploadingPath(pathKey);
    setCmsError("");

    try {
      const response = await crmApi.uploadLandingAsset(file, folder);
      if (index === null) {
        updateDraftSection(section, field, response.url);
      } else {
        updateDraftListItem(section, index, field, response.url);
      }
      setCmsStatus(t("imageUploaded"));
    } catch (error) {
      setCmsError(extractApiError(error, t("saveError")));
    } finally {
      setUploadingPath("");
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setCmsError("");

    try {
      const response = await crmApi.updateLandingContent({ draft_content: cmsDraft, publish: true });
      setCmsDraft(response.draft_content);
      setCmsPublished(response.content);
      setHasUnpublishedChanges(Boolean(response.has_unpublished_changes));
      lastSavedDraftRef.current = JSON.stringify(response.draft_content);
      setCmsStatus(t("publishSuccess"));
    } catch (error) {
      setCmsError(extractApiError(error, t("saveError")));
    } finally {
      setPublishing(false);
    }
  };

  const renderListActions = (section, index, length) => (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => moveDraftListItem(section, index, -1)}
        disabled={index === 0}
        className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-200 disabled:opacity-40"
      >
        {t("moveUp")}
      </button>
      <button
        type="button"
        onClick={() => moveDraftListItem(section, index, 1)}
        disabled={index === length - 1}
        className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-200 disabled:opacity-40"
      >
        {t("moveDown")}
      </button>
      <button
        type="button"
        onClick={() => removeDraftListItem(section, index)}
        className="rounded-2xl border border-rose-400/30 px-4 py-3 text-sm text-rose-200"
      >
        {t("remove")}
      </button>
    </div>
  );

  const renderImageField = ({ label, value, section, field, index = null, folder }) => {
    const pathKey = `${section}-${index ?? "single"}-${field}`;

    return (
      <div className="space-y-3">
        <Field label={label}>
          <input
            type="file"
            accept="image/*"
            onChange={(event) =>
              handleUpload({
                file: event.target.files?.[0],
                section,
                index,
                field,
                folder
              })
            }
            className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-brand-500 file:px-4 file:py-2 file:text-white"
          />
        </Field>
        <input
          type="url"
          value={value}
          onChange={(event) => (index === null ? updateDraftSection(section, field, event.target.value) : updateDraftListItem(section, index, field, event.target.value))}
          className={inputClassName()}
          placeholder="https://..."
        />
        {uploadingPath === pathKey ? <p className="text-xs text-brand-100">{t("uploading")}</p> : null}
        {value ? <img src={value} alt={label} className="h-40 w-full rounded-2xl object-cover" /> : null}
      </div>
    );
  };

  const renderTabContent = () => {
    if (activeTab === "branding") {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t("siteNameLabel")}>
            <input
              type="text"
              value={cmsDraft.branding.site_name}
              onChange={(event) => updateDraftSection("branding", "site_name", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <div className="md:col-span-2">
            {renderImageField({
              label: t("logoLabel"),
              value: cmsDraft.branding.logo_url,
              section: "branding",
              field: "logo_url",
              folder: "branding"
            })}
          </div>
        </div>
      );
    }

    if (activeTab === "hero") {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t("heroTitleLabel")}>
            <input
              type="text"
              value={cmsDraft.hero.title}
              onChange={(event) => updateDraftSection("hero", "title", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("heroCtaLabel")}>
            <input
              type="text"
              value={cmsDraft.hero.cta_text}
              onChange={(event) => updateDraftSection("hero", "cta_text", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label={t("heroSubtitleLabel")}>
              <textarea
                value={cmsDraft.hero.subtitle}
                onChange={(event) => updateDraftSection("hero", "subtitle", event.target.value)}
                className={textareaClassName()}
              />
            </Field>
          </div>
        </div>
      );
    }

    if (activeTab === "seo") {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t("metaTitleLabel")}>
            <input
              type="text"
              value={cmsDraft.seo.meta_title}
              onChange={(event) => updateDraftSection("seo", "meta_title", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("metaDescriptionLabel")}>
            <textarea
              value={cmsDraft.seo.meta_description}
              onChange={(event) => updateDraftSection("seo", "meta_description", event.target.value)}
              className={textareaClassName()}
            />
          </Field>
          <div className="md:col-span-2">
            {renderImageField({
              label: t("ogImageLabel"),
              value: cmsDraft.seo.og_image_url,
              section: "seo",
              field: "og_image_url",
              folder: "seo"
            })}
          </div>
        </div>
      );
    }

    if (activeTab === "stats") {
      return (
        <div className="space-y-4">
          {cmsDraft.stats.map((item, index) => (
            <div key={`stat-${index}`} className="grid gap-4 rounded-3xl border border-white/10 p-4 md:grid-cols-2">
              <Field label={t("labelField")}>
                <input
                  type="text"
                  value={item.label}
                  onChange={(event) => updateDraftListItem("stats", index, "label", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <Field label={t("valueField")}>
                <input
                  type="text"
                  value={item.value}
                  onChange={(event) => updateDraftListItem("stats", index, "value", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <div className="md:col-span-2">{renderListActions("stats", index, cmsDraft.stats.length)}</div>
            </div>
          ))}
          <button type="button" onClick={() => addDraftListItem("stats", createStat)} className="rounded-2xl border border-dashed border-brand-300/50 px-4 py-3 text-sm text-brand-100">
            {t("addStat")}
          </button>
        </div>
      );
    }

    if (activeTab === "courses") {
      return (
        <div className="space-y-4">
          {cmsDraft.courses.map((course, index) => (
            <div key={`course-${index}`} className="grid gap-4 rounded-3xl border border-white/10 p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label={t("courseNameLabel")}>
                  <input
                    type="text"
                    value={course.name}
                    onChange={(event) => updateDraftListItem("courses", index, "name", event.target.value)}
                    className={inputClassName()}
                  />
                </Field>
                <Field label={t("courseDurationLabel")}>
                  <input
                    type="text"
                    value={course.duration}
                    onChange={(event) => updateDraftListItem("courses", index, "duration", event.target.value)}
                    className={inputClassName()}
                  />
                </Field>
                <Field label={t("coursePriceLabel")}>
                  <PriceInput
                    value={course.price}
                    onChange={(value) => updateDraftListItem("courses", index, "price", value)}
                    className={inputClassName()}
                  />
                </Field>
              </div>
              <Field label={t("descriptionField")}>
                <textarea
                  value={course.description}
                  onChange={(event) => updateDraftListItem("courses", index, "description", event.target.value)}
                  className={textareaClassName()}
                />
              </Field>
              {renderImageField({
                label: t("imageField"),
                value: course.image_url,
                section: "courses",
                field: "image_url",
                index,
                folder: "courses"
              })}
              {renderListActions("courses", index, cmsDraft.courses.length)}
            </div>
          ))}
          <button type="button" onClick={() => addDraftListItem("courses", createCourse)} className="rounded-2xl border border-dashed border-brand-300/50 px-4 py-3 text-sm text-brand-100">
            {t("addCourse")}
          </button>
        </div>
      );
    }

    if (activeTab === "why_us") {
      return (
        <div className="space-y-4">
          {cmsDraft.why_us.map((item, index) => (
            <div key={`why-us-${index}`} className="grid gap-4 rounded-3xl border border-white/10 p-4 md:grid-cols-2">
              <Field label={t("titleField")}>
                <input
                  type="text"
                  value={item.title}
                  onChange={(event) => updateDraftListItem("why_us", index, "title", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <Field label={t("iconField")}>
                <input
                  type="text"
                  value={item.icon}
                  onChange={(event) => updateDraftListItem("why_us", index, "icon", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label={t("descriptionField")}>
                  <textarea
                    value={item.description}
                    onChange={(event) => updateDraftListItem("why_us", index, "description", event.target.value)}
                    className={textareaClassName()}
                  />
                </Field>
              </div>
              <div className="md:col-span-2">{renderListActions("why_us", index, cmsDraft.why_us.length)}</div>
            </div>
          ))}
          <button type="button" onClick={() => addDraftListItem("why_us", createWhyUs)} className="rounded-2xl border border-dashed border-brand-300/50 px-4 py-3 text-sm text-brand-100">
            {t("addWhyUs")}
          </button>
        </div>
      );
    }

    if (activeTab === "teacher") {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t("teacherNameLabel")}>
            <input
              type="text"
              value={cmsDraft.teacher.name}
              onChange={(event) => updateDraftSection("teacher", "name", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("teacherTitleLabel")}>
            <input
              type="text"
              value={cmsDraft.teacher.title}
              onChange={(event) => updateDraftSection("teacher", "title", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("experienceYearsLabel")}>
            <input
              type="number"
              value={cmsDraft.teacher.experience_years}
              onChange={(event) => updateDraftSection("teacher", "experience_years", Number(event.target.value))}
              className={inputClassName()}
              min="0"
            />
          </Field>
          <div className="md:col-span-2">
            <Field label={t("bioField")}>
              <textarea
                value={cmsDraft.teacher.bio}
                onChange={(event) => updateDraftSection("teacher", "bio", event.target.value)}
                className={textareaClassName()}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            {renderImageField({
              label: t("teacherPhotoLabel"),
              value: cmsDraft.teacher.photo_url,
              section: "teacher",
              field: "photo_url",
              folder: "teacher"
            })}
          </div>
        </div>
      );
    }

    if (activeTab === "achievements") {
      return (
        <div className="space-y-4">
          {cmsDraft.achievements.map((item, index) => (
            <div key={`achievement-${index}`} className="grid gap-4 rounded-3xl border border-white/10 p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label={t("titleField")}>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(event) => updateDraftListItem("achievements", index, "title", event.target.value)}
                    className={inputClassName()}
                  />
                </Field>
                <Field label={t("studentNameLabel")}>
                  <input
                    type="text"
                    value={item.student_name}
                    onChange={(event) => updateDraftListItem("achievements", index, "student_name", event.target.value)}
                    className={inputClassName()}
                  />
                </Field>
              </div>
              <Field label={t("descriptionField")}>
                <textarea
                  value={item.description}
                  onChange={(event) => updateDraftListItem("achievements", index, "description", event.target.value)}
                  className={textareaClassName()}
                />
              </Field>
              {renderImageField({
                label: t("imageField"),
                value: item.image_url,
                section: "achievements",
                field: "image_url",
                index,
                folder: "achievements"
              })}
              {renderListActions("achievements", index, cmsDraft.achievements.length)}
            </div>
          ))}
          <button type="button" onClick={() => addDraftListItem("achievements", createAchievement)} className="rounded-2xl border border-dashed border-brand-300/50 px-4 py-3 text-sm text-brand-100">
            {t("addAchievement")}
          </button>
        </div>
      );
    }

    if (activeTab === "location") {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t("addressLabel")}>
            <input
              type="text"
              value={cmsDraft.location.address}
              onChange={(event) => updateDraftSection("location", "address", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("locationPhoneLabel")}>
            <PhoneInput
              value={cmsDraft.location.phone}
              onChange={(value) => updateDraftSection("location", "phone", value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("workingHoursLabel")}>
            <input
              type="text"
              value={cmsDraft.location.working_hours}
              onChange={(event) => updateDraftSection("location", "working_hours", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label={t("mapEmbedLabel")}>
            <input
              type="url"
              value={cmsDraft.location.map_embed_url}
              onChange={(event) => updateDraftSection("location", "map_embed_url", event.target.value)}
              className={inputClassName()}
            />
          </Field>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Field label={t("footerDescriptionLabel")}>
          <textarea
            value={cmsDraft.footer.description}
            onChange={(event) => updateDraftSection("footer", "description", event.target.value)}
            className={textareaClassName()}
          />
        </Field>

        <div className="space-y-4">
          {footerLinkRows.map(([key, value], index) => (
            <div key={`social-${index}`} className="grid gap-4 rounded-3xl border border-white/10 p-4 md:grid-cols-[0.9fr_1.1fr_auto]">
              <Field label={t("platformLabel")}>
                <input
                  type="text"
                  value={key}
                  onChange={(event) => updateFooterSocialLink(index, event.target.value, value)}
                  className={inputClassName()}
                />
              </Field>
              <Field label={t("urlLabel")}>
                <input
                  type="url"
                  value={value}
                  onChange={(event) => updateFooterSocialLink(index, key, event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <button type="button" onClick={() => removeFooterSocialLink(index)} className="self-end rounded-2xl border border-rose-400/30 px-4 py-3 text-sm text-rose-200">
                {t("remove")}
              </button>
            </div>
          ))}
          <button type="button" onClick={addFooterSocialLink} className="rounded-2xl border border-dashed border-brand-300/50 px-4 py-3 text-sm text-brand-100">
            {t("addLink")}
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return <div className="glass-card rounded-[2rem] p-6 text-slate-200">{t("loading")}</div>;
  }

  return (
    <div className="space-y-6">
      <section className="glass-card rounded-[2rem] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.35em] text-brand-100/70">{t("settings")}</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">{t("settingsPageTitle")}</h1>
        <p className="mt-3 max-w-3xl text-slate-300">{t("settingsPageSubtitle")}</p>
      </section>

      <SectionCard title={t("splitSectionTitle")} description={t("splitSectionDescription")}>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <Field label={t("teacherShareLabel")}>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={financeSettings.split_percentage}
                onChange={(event) => handleSplitChange(event.target.value)}
                className="w-full accent-brand-500"
              />
            </Field>

            <Field label={t("teacherShareNumberLabel")}>
              <input
                type="number"
                min="0"
                max="100"
                value={financeSettings.split_percentage}
                onChange={(event) => handleSplitChange(event.target.value)}
                className={inputClassName()}
              />
            </Field>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <p className="text-sm text-slate-400">{t("splitPreview")}</p>
            <p className="mt-4 text-lg text-white">
              {t("teacherLabel")}: <span className="font-semibold">{Math.round(Number(financeSettings.split_percentage))}%</span>
            </p>
            <p className="mt-2 text-lg text-white">
              {t("ownerLabel")}: <span className="font-semibold">{Math.round(Number(financeSettings.owner_percentage))}%</span>
            </p>
            <button
              type="button"
              onClick={handleSaveSplit}
              className="mt-6 rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
            >
              {t("save")}
            </button>
            {splitStatus ? <p className="mt-3 text-sm text-brand-100">{splitStatus}</p> : null}
          </div>
        </div>
      </SectionCard>

      <SectionCard title={t("profileSectionTitle")} description={t("profileSectionDescription")}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={t("firstNameLabel")}>
                <input
                  type="text"
                  value={profile.first_name}
                  onChange={(event) => setProfile((current) => ({ ...current, first_name: event.target.value }))}
                  className={inputClassName()}
                />
              </Field>
              <Field label={t("lastNameLabel")}>
                <input
                  type="text"
                  value={profile.last_name}
                  onChange={(event) => setProfile((current) => ({ ...current, last_name: event.target.value }))}
                  className={inputClassName()}
                />
              </Field>
            </div>
            <Field label={t("email")}>
              <input
                type="email"
                value={profile.email}
                onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))}
                className={inputClassName()}
              />
            </Field>
            <Field label={t("phone")}>
              <PhoneInput
                value={profile.phone}
                onChange={(value) => setProfile((current) => ({ ...current, phone: value }))}
                className={inputClassName()}
              />
            </Field>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
            >
              {t("saveProfile")}
            </button>
            {profileStatus ? <p className="text-sm text-brand-100">{profileStatus}</p> : null}
          </div>

          <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <Field label={t("currentPasswordLabel")}>
              <input
                type="password"
                value={passwordForm.current_password}
                onChange={(event) => setPasswordForm((current) => ({ ...current, current_password: event.target.value }))}
                className={inputClassName()}
              />
            </Field>
            <Field label={t("newPasswordLabel")}>
              <input
                type="password"
                value={passwordForm.new_password}
                onChange={(event) => setPasswordForm((current) => ({ ...current, new_password: event.target.value }))}
                className={inputClassName()}
              />
            </Field>
            <Field label={t("confirmPasswordLabel")}>
              <input
                type="password"
                value={passwordForm.confirm_new_password}
                onChange={(event) => setPasswordForm((current) => ({ ...current, confirm_new_password: event.target.value }))}
                className={inputClassName()}
              />
            </Field>
            <button
              type="button"
              onClick={handleChangePassword}
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-medium text-white transition hover:border-brand-400"
            >
              {t("changePassword")}
            </button>
            {passwordStatus ? <p className="text-sm text-brand-100">{passwordStatus}</p> : null}
          </div>
        </div>
      </SectionCard>

      <SectionCard title={t("languageSectionTitle")} description={t("languageSectionDescription")}>
        <div className="flex flex-wrap gap-3">
          {LANGUAGE_OPTIONS.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => handleLanguageChange(language.code)}
              className={`rounded-full px-5 py-3 text-sm font-medium transition ${
                i18n.language === language.code
                  ? "bg-brand-500 text-white"
                  : "border border-white/10 bg-white/5 text-slate-200 hover:border-brand-400"
              }`}
            >
              {language.label}
            </button>
          ))}
        </div>
        {languageStatus ? <p className="mt-4 text-sm text-brand-100">{languageStatus}</p> : null}
      </SectionCard>

      <SectionCard
        title={t("landingCmsTitle")}
        description={t("landingCmsDescription")}
        actions={
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.open(LANDING_PREVIEW_URL, "_blank", "noopener,noreferrer")}
              className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-white transition hover:border-brand-400"
            >
              {t("previewLanding")}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="rounded-2xl bg-brand-500 px-4 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {publishing ? t("publishing") : t("publish")}
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          {CMS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                activeTab === tab.key ? "bg-brand-500 text-white" : "border border-white/10 bg-white/5 text-slate-300 hover:text-white"
              }`}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-slate-950/40 p-5">{renderTabContent()}</div>

        <div className="mt-5 grid gap-4 rounded-3xl border border-white/10 bg-slate-950/60 p-5 md:grid-cols-2">
          <div>
            <p className="text-sm text-slate-400">{t("draftState")}</p>
            <p className="mt-2 text-white">{cmsStatus || t("draftAutosaveHint")}</p>
            {cmsError ? <p className="mt-2 text-sm text-rose-300">{cmsError}</p> : null}
          </div>
          <div>
            <p className="text-sm text-slate-400">{t("publishState")}</p>
            <p className="mt-2 text-white">
              {hasUnpublishedChanges ? t("hasDraftChanges") : t("publishedUpToDate")}
            </p>
            <p className="mt-2 text-xs text-slate-400">{cmsPublished.hero.title}</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
