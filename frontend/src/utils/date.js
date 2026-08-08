const WEEKDAY_KEYS = {
  monday: "weekdayMonday",
  tuesday: "weekdayTuesday",
  wednesday: "weekdayWednesday",
  thursday: "weekdayThursday",
  friday: "weekdayFriday",
  saturday: "weekdaySaturday",
  sunday: "weekdaySunday"
};

export function formatDashboardDate(dateString, locale = "uz") {
  if (!dateString) {
    return "";
  }

  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : locale === "ru" ? "ru-RU" : "uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${dateString}T00:00:00`));
}

export function formatWeekdayLabel(weekday, t = null) {
  const key = WEEKDAY_KEYS[weekday];
  return key && t ? t(key) : weekday;
}
