export const DAYS_OF_WEEK = [
  { value: "monday", labelKey: "weekdayMonday" },
  { value: "tuesday", labelKey: "weekdayTuesday" },
  { value: "wednesday", labelKey: "weekdayWednesday" },
  { value: "thursday", labelKey: "weekdayThursday" },
  { value: "friday", labelKey: "weekdayFriday" },
  { value: "saturday", labelKey: "weekdaySaturday" },
  { value: "sunday", labelKey: "weekdaySunday" }
];

export function formatDays(days = [], t = null) {
  return days
    .map((day) => {
      const dayConfig = DAYS_OF_WEEK.find((item) => item.value === day);
      return dayConfig && t ? t(dayConfig.labelKey) : dayConfig?.labelKey || day;
    })
    .join(", ");
}

export function formatTimeRange(startTime, endTime) {
  return `${String(startTime || "").slice(0, 5)} - ${String(endTime || "").slice(0, 5)}`;
}
