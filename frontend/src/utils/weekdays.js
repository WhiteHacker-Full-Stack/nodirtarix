const WEEKDAY_ALIASES = {
  sunday: ["sunday", "sun"],
  monday: ["monday", "mon"],
  tuesday: ["tuesday", "tue"],
  wednesday: ["wednesday", "wed"],
  thursday: ["thursday", "thu"],
  friday: ["friday", "fri"],
  saturday: ["saturday", "sat"]
};

export function getDateWeekday(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][date.getDay()];
}

export function isLessonDay(dateString, daysOfWeek = []) {
  const weekday = getDateWeekday(dateString);
  const aliases = WEEKDAY_ALIASES[weekday] || [weekday];
  return daysOfWeek.some((day) => aliases.includes(String(day).toLowerCase()));
}

export function getMonthLessonDays(month, daysOfWeek = []) {
  const [year, monthNumber] = month.split("-").map(Number);
  const daysCount = new Date(year, monthNumber, 0).getDate();

  return Array.from({ length: daysCount }, (_, index) => {
    const day = index + 1;
    const date = `${year}-${String(monthNumber).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { day, date };
  }).filter((day) => isLessonDay(day.date, daysOfWeek));
}
