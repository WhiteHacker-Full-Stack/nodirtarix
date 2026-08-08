import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { landingApi } from "../api/client";
import { LanguageSwitcher } from "../components/LanguageSwitcher";

const initialForm = {
  first_name: "",
  last_name: "",
  phone: "",
  interested_course: "",
  message: ""
};

const fallbackContent = {
  branding: {
    site_name: "NodirTarix",
    logo_url: ""
  },
  hero: {
    title: "NodirTarix bilan natijaga yo'naltirilgan ta'lim",
    subtitle: "Tarix, ingliz tili va aniq fanlar bo'yicha zamonaviy, tizimli va ishonchli tayyorgarlik markazi.",
    cta_text: "Ro'yxatdan o'tish"
  },
  stats: [
    { label: "Kurslar", value: "12+" },
    { label: "O'quvchilar", value: "500+" },
    { label: "Muvaffaqiyat", value: "95%" },
    { label: "Yil tajriba", value: "5" }
  ],
  courses: [
    {
      name: "Tarix",
      description: "DTM va maktab dasturiga mos, chuqur tahliliy kurs.",
      duration: "8 oy",
      price: "500000",
      image_url: ""
    }
  ],
  why_us: [
    {
      title: "Tizimli yondashuv",
      description: "Har bir mavzu test va individual tahlil bilan mustahkamlanadi.",
      icon: "01"
    },
    {
      title: "Doimiy nazorat",
      description: "Davomat, vazifa va natijalar muntazam kuzatib boriladi.",
      icon: "02"
    },
    {
      title: "Natijaga fokus",
      description: "Amaliy mashg'ulotlar va strategik tayyorgarlik orqali yuqori natija.",
      icon: "03"
    }
  ],
  teacher: {
    name: "Nodir aka",
    title: "Asosiy o'qituvchi",
    bio: "Ko'p yillik tajribaga ega mentor, o'quvchilarni imtihon va grant yo'nalishlariga tayyorlaydi.",
    photo_url: "",
    experience_years: 5
  },
  achievements: [
    {
      title: "Grant asosida talaba bo'ldi",
      description: "Yuqori ball bilan oliygohga qabul qilindi.",
      image_url: "",
      student_name: "Aziza"
    }
  ],
  location: {
    address: "Toshkent shahri",
    map_embed_url: "",
    phone: "+998901234567",
    working_hours: "Du-Sha 09:00 - 19:00"
  },
  footer: {
    description: "NodirTarix bilan puxta tayyorgarlikni bugundan boshlang.",
    social_links: {
      telegram: "https://t.me/example"
    }
  },
  seo: {
    meta_title: "NodirTarix o'quv markazi",
    meta_description: "Tarix, ingliz tili va aniq fanlar bo'yicha natijador ta'lim markazi.",
    og_image_url: ""
  }
};

const SECTION_LINKS = [
  { key: "hero", href: "#hero", labelKey: "navHome" },
  { key: "courses", href: "#courses", labelKey: "navCourses" },
  { key: "why-us", href: "#why-us", labelKey: "navWhyUs" },
  { key: "teacher", href: "#teacher", labelKey: "navTeacher" },
  { key: "achievements", href: "#achievements", labelKey: "navResults" },
  { key: "location", href: "#location", labelKey: "navLocation" }
];

function getLandingError(error, fallbackMessage) {
  const data = error?.response?.data;
  if (!data) {
    return fallbackMessage;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  const firstKey = Object.keys(data)[0];
  const firstValue = data[firstKey];
  if (Array.isArray(firstValue) && firstValue[0]) {
    return firstValue[0];
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return fallbackMessage;
}

function upsertMeta(attribute, key, content) {
  if (!content) {
    return;
  }

  const selector = attribute === "name" ? `meta[name="${key}"]` : `meta[property="${key}"]`;
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function useSeo(content) {
  useEffect(() => {
    const siteName = content.branding?.site_name || "NodirTarix";
    const title = content.seo?.meta_title || content.hero?.title || siteName;
    const description = content.seo?.meta_description || content.hero?.subtitle || siteName;
    const image = content.seo?.og_image_url || content.branding?.logo_url || content.teacher?.photo_url || "";

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:site_name", siteName);
    if (image) {
      upsertMeta("property", "og:image", image);
    }
  }, [content]);
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="h-20 rounded-[2rem] bg-slate-200/70" />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="h-[28rem] rounded-[2.5rem] bg-slate-200/70" />
        <div className="h-[28rem] rounded-[2.5rem] bg-slate-200/70" />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 rounded-[2rem] bg-slate-200/70" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-80 rounded-[2rem] bg-slate-200/70" />
        ))}
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, align = "left", invert = false }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className={`text-xs font-semibold uppercase tracking-[0.35em] ${invert ? "text-cyan-300" : "text-cyan-700"}`}>{eyebrow}</p>
      <h2 className={`mt-3 text-3xl font-semibold leading-tight md:text-4xl ${invert ? "text-white" : "text-slate-950"}`}>{title}</h2>
      {description ? (
        <p className={`mt-4 text-base leading-7 ${invert ? "text-slate-300" : "text-slate-600"}`}>{description}</p>
      ) : null}
    </div>
  );
}

function Logo({ branding }) {
  if (branding.logo_url) {
    return <img src={branding.logo_url} alt={branding.site_name} className="h-11 w-auto rounded-2xl object-contain" loading="lazy" />;
  }

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">
      {(branding.site_name || "N").slice(0, 1)}
    </div>
  );
}

export function LandingPage() {
  const { t } = useTranslation();
  const [content, setContent] = useState(fallbackContent);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useSeo(content);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const response = await landingApi.getContent();
        setContent(response);
      } catch (_error) {
        setContent(fallbackContent);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, []);

  const courseOptions = useMemo(
    () => content.courses.map((course) => course.name).filter(Boolean),
    [content.courses]
  );

  useEffect(() => {
    if (!form.interested_course && courseOptions[0]) {
      setForm((current) => ({ ...current, interested_course: courseOptions[0] }));
    }
  }, [courseOptions, form.interested_course]);

  const handleScrollTo = (targetId, selectedCourse = "") => {
    if (selectedCourse) {
      setForm((current) => ({ ...current, interested_course: selectedCourse }));
    }

    const node = document.querySelector(targetId);
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    const normalizedPhone = form.phone.replace(/[^\d+]/g, "");
    if (!/^\+?\d{9,15}$/.test(normalizedPhone)) {
      setErrorMessage(t("phoneValidation"));
      return;
    }

    setSubmitting(true);

    try {
      await landingApi.submitLead({ ...form, phone: normalizedPhone });
      setSuccessMessage(t("leadSuccess"));
      setForm({ ...initialForm, interested_course: courseOptions[0] || "" });
    } catch (error) {
      setErrorMessage(getLandingError(error, t("leadError")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto max-w-7xl">
        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-8 md:space-y-12">
            <header className="sticky top-4 z-40 rounded-[2rem] border border-white/70 bg-white/85 px-4 py-4 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur md:px-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <button type="button" onClick={() => handleScrollTo("#hero")} className="flex items-center gap-3 text-left">
                  <Logo branding={content.branding} />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">{t("landingLabel")}</p>
                    <h1 className="text-lg font-semibold text-slate-950">{content.branding.site_name}</h1>
                  </div>
                </button>

                <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
                  {SECTION_LINKS.map((link) => (
                    <button
                      key={link.key}
                      type="button"
                      onClick={() => handleScrollTo(link.href)}
                      className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-slate-950"
                    >
                      {t(link.labelKey)}
                    </button>
                  ))}
                </nav>

                <div className="flex flex-wrap items-center gap-3">
                  <LanguageSwitcher />
                  <button
                    type="button"
                    onClick={() => handleScrollTo("#lead-form")}
                    className="rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    {t("heroRegister")}
                  </button>
                </div>
              </div>
            </header>

            <section id="hero" className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="overflow-hidden rounded-[2.5rem] bg-[linear-gradient(135deg,#ecfeff_0%,#ffffff_48%,#fff7ed_100%)] p-6 shadow-[0_30px_120px_rgba(15,23,42,0.08)] md:p-10 lg:min-h-[78vh] lg:p-14">
                <div className="flex h-full flex-col justify-between gap-10">
                  <div>
                    <div className="inline-flex rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">
                      {content.branding.site_name}
                    </div>
                    <h2 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight text-slate-950 md:text-5xl lg:text-6xl">
                      {content.hero.title}
                    </h2>
                    <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">{content.hero.subtitle}</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleScrollTo("#lead-form")}
                        className="rounded-full bg-slate-950 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                      >
                        {content.hero.cta_text || t("heroRegister")}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleScrollTo("#courses")}
                        className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-900 transition hover:border-slate-950"
                      >
                        {t("heroSecondary")}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {content.stats.map((stat, index) => (
                      <article key={`${stat.label}-${index}`} className="rounded-[1.75rem] border border-white/80 bg-white/80 p-5 shadow-sm">
                        <p className="text-3xl font-semibold text-slate-950">{stat.value}</p>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{stat.label}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="rounded-[2.5rem] bg-slate-950 p-6 text-white shadow-[0_30px_120px_rgba(15,23,42,0.18)] md:p-8 lg:min-h-[78vh]">
                <div className="flex h-full flex-col justify-between gap-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300">{t("quickApplyLabel")}</p>
                    <h3 className="mt-4 text-3xl font-semibold text-white">{t("quickApplyTitle")}</h3>
                    <p className="mt-4 text-sm leading-7 text-slate-300">{t("quickApplyDescription")}</p>
                  </div>

                  <div className="space-y-4">
                    {content.courses.slice(0, 3).map((course, index) => (
                      <button
                        key={`${course.name}-${index}`}
                        type="button"
                        onClick={() => handleScrollTo("#lead-form", course.name)}
                        className="flex w-full items-center justify-between rounded-[1.75rem] border border-white/10 bg-white/5 px-5 py-4 text-left transition hover:border-cyan-300/40 hover:bg-white/10"
                      >
                        <div>
                          <p className="text-lg font-medium text-white">{course.name}</p>
                          <p className="mt-1 text-sm text-slate-300">{course.duration}</p>
                        </div>
                        <span className="text-cyan-300">{course.price} so'm</span>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                    <p className="text-sm text-slate-300">{t("contactMini")}</p>
                    <p className="mt-3 text-xl font-semibold text-white">{content.location.phone}</p>
                    <p className="mt-2 text-sm text-slate-400">{content.location.working_hours}</p>
                  </div>
                </div>
              </aside>
            </section>

            <section id="courses" className="rounded-[2.5rem] bg-white p-6 shadow-[0_30px_120px_rgba(15,23,42,0.08)] md:p-10">
              <SectionHeading
                eyebrow={t("coursesEyebrow")}
                title={t("coursesTitle")}
                description={t("coursesDescription")}
              />

              <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {content.courses.map((course, index) => (
                  <article key={`${course.name}-${index}`} className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50">
                    <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                      {course.image_url ? (
                        <img
                          src={course.image_url}
                          alt={course.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#cffafe_0%,#e2e8f0_100%)] text-sm uppercase tracking-[0.35em] text-slate-500">
                          {course.name}
                        </div>
                      )}
                    </div>
                    <div className="space-y-4 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-2xl font-semibold text-slate-950">{course.name}</h3>
                          <p className="mt-2 text-sm leading-6 text-slate-600">{course.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between rounded-[1.25rem] bg-white px-4 py-3 text-sm">
                        <span className="text-slate-500">{course.duration}</span>
                        <span className="font-semibold text-slate-950">{course.price} so'm</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleScrollTo("#lead-form", course.name)}
                        className="w-full rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-950 transition hover:border-slate-950"
                      >
                        {t("courseDetails")}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section id="why-us" className="rounded-[2.5rem] bg-[linear-gradient(180deg,#f8fafc_0%,#ffffff_100%)] p-6 shadow-[0_30px_120px_rgba(15,23,42,0.05)] md:p-10">
              <SectionHeading
                eyebrow={t("whyUsEyebrow")}
                title={t("whyUsTitle")}
                description={t("whyUsDescription")}
                align="center"
              />

              <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {content.why_us.map((item, index) => (
                  <article key={`${item.title}-${index}`} className="rounded-[2rem] border border-slate-200 bg-white p-6">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-lg font-semibold text-cyan-700">
                      {item.icon || String(index + 1).padStart(2, "0")}
                    </div>
                    <h3 className="mt-5 text-xl font-semibold text-slate-950">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                  </article>
                ))}
              </div>
            </section>

            <section id="teacher" className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-[0_30px_120px_rgba(15,23,42,0.08)]">
                {content.teacher.photo_url ? (
                  <img
                    src={content.teacher.photo_url}
                    alt={content.teacher.name}
                    loading="lazy"
                    className="h-full min-h-[360px] w-full object-cover"
                  />
                ) : (
                  <div className="flex min-h-[360px] items-center justify-center bg-[linear-gradient(135deg,#e2e8f0_0%,#cffafe_100%)] text-3xl font-semibold text-slate-700">
                    {content.teacher.name}
                  </div>
                )}
              </div>

              <div className="rounded-[2.5rem] bg-slate-950 p-6 text-white shadow-[0_30px_120px_rgba(15,23,42,0.18)] md:p-10">
                <SectionHeading
                  eyebrow={t("teacherEyebrow")}
                  title={content.teacher.name}
                  description={content.teacher.bio}
                  invert
                />
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                    <p className="text-sm text-slate-400">{t("teacherRole")}</p>
                    <p className="mt-2 text-xl font-semibold text-white">{content.teacher.title}</p>
                  </div>
                  <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                    <p className="text-sm text-slate-400">{t("teacherExperience")}</p>
                    <p className="mt-2 text-xl font-semibold text-white">
                      {content.teacher.experience_years} {t("yearsShort")}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section id="achievements" className="rounded-[2.5rem] bg-white p-6 shadow-[0_30px_120px_rgba(15,23,42,0.08)] md:p-10">
              <SectionHeading
                eyebrow={t("resultsEyebrow")}
                title={t("resultsTitle")}
                description={t("resultsDescription")}
              />

              <div className="mt-8 flex snap-x gap-5 overflow-x-auto pb-2">
                {content.achievements.map((item, index) => (
                  <article
                    key={`${item.student_name}-${index}`}
                    className="min-w-[280px] max-w-[280px] snap-start overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50 md:min-w-[340px] md:max-w-[340px]"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#fed7aa_0%,#f8fafc_100%)] text-sm uppercase tracking-[0.35em] text-slate-500">
                          {item.student_name}
                        </div>
                      )}
                    </div>
                    <div className="space-y-3 p-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">{item.student_name}</p>
                      <h3 className="text-xl font-semibold text-slate-950">{item.title}</h3>
                      <p className="text-sm leading-7 text-slate-600">{item.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section id="location" className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-[2.5rem] bg-white p-6 shadow-[0_30px_120px_rgba(15,23,42,0.08)] md:p-10">
                <SectionHeading
                  eyebrow={t("locationEyebrow")}
                  title={t("locationTitle")}
                  description={t("locationDescription")}
                />

                <div className="mt-8 space-y-4">
                  <div className="rounded-[1.75rem] bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">{t("addressLabel")}</p>
                    <p className="mt-2 text-lg font-medium text-slate-950">{content.location.address}</p>
                  </div>
                  <div className="rounded-[1.75rem] bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">{t("phoneLabel")}</p>
                    <p className="mt-2 text-lg font-medium text-slate-950">{content.location.phone}</p>
                  </div>
                  <div className="rounded-[1.75rem] bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">{t("hoursLabel")}</p>
                    <p className="mt-2 text-lg font-medium text-slate-950">{content.location.working_hours}</p>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-[2.5rem] bg-white p-3 shadow-[0_30px_120px_rgba(15,23,42,0.08)]">
                {content.location.map_embed_url ? (
                  <iframe
                    title="location-map"
                    src={content.location.map_embed_url}
                    loading="lazy"
                    className="h-[420px] w-full rounded-[2rem]"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex h-[420px] items-center justify-center rounded-[2rem] bg-[linear-gradient(135deg,#e2e8f0_0%,#f8fafc_100%)] p-8 text-center text-slate-600">
                    {content.location.address}
                  </div>
                )}
              </div>
            </section>

            <section id="lead-form" className="rounded-[2.5rem] bg-slate-950 p-6 text-white shadow-[0_30px_120px_rgba(15,23,42,0.18)] md:p-10">
              <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
                <div>
                  <SectionHeading
                    eyebrow={t("formEyebrow")}
                    title={t("formTitle")}
                    description={t("formDescription")}
                    invert
                  />
                  <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                    <p className="text-sm text-slate-300">{t("leadHelper")}</p>
                    <p className="mt-3 text-2xl font-semibold text-white">{content.location.phone}</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-5 md:grid-cols-2 md:p-6">
                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">{t("firstName")}</span>
                    <input
                      type="text"
                      value={form.first_name}
                      onChange={(event) => setForm((current) => ({ ...current, first_name: event.target.value }))}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">{t("lastName")}</span>
                    <input
                      type="text"
                      value={form.last_name}
                      onChange={(event) => setForm((current) => ({ ...current, last_name: event.target.value }))}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">{t("phone")}</span>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      placeholder="+998 90 123 45 67"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">{t("course")}</span>
                    <select
                      value={form.interested_course}
                      onChange={(event) => setForm((current) => ({ ...current, interested_course: event.target.value }))}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      required
                    >
                      {courseOptions.map((course) => (
                        <option key={course} value={course} className="bg-slate-950">
                          {course}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-sm text-slate-300">{t("message")}</span>
                    <textarea
                      value={form.message}
                      onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                      className="min-h-32 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                    />
                  </label>

                  {successMessage ? <p className="text-sm text-emerald-300 md:col-span-2">{successMessage}</p> : null}
                  {errorMessage ? <p className="text-sm text-rose-300 md:col-span-2">{errorMessage}</p> : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-white px-6 py-3 text-sm font-medium text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
                  >
                    {submitting ? t("submitting") : t("send")}
                  </button>
                </form>
              </div>
            </section>

            <footer className="rounded-[2.5rem] bg-white p-6 shadow-[0_30px_120px_rgba(15,23,42,0.08)] md:p-10">
              <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
                <div className="flex items-start gap-4">
                  <Logo branding={content.branding} />
                  <div>
                    <h3 className="text-2xl font-semibold text-slate-950">{content.branding.site_name}</h3>
                    <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">{content.footer.description}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 lg:items-end">
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(content.footer.social_links || {}).map(([name, url]) => (
                      <a
                        key={name}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
                      >
                        {name}
                      </a>
                    ))}
                  </div>
                  <p className="text-sm text-slate-500">
                    {t("copyright")} {new Date().getFullYear()} {content.branding.site_name}
                  </p>
                </div>
              </div>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}
