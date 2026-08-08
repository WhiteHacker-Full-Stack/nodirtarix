const currencyFormatter = new Intl.NumberFormat("uz-UZ");

export function formatCurrency(value) {
  const amount = Number(value || 0);
  return `${currencyFormatter.format(amount)} so'm`;
}

export function formatDate(dateValue) {
  const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  if (Number.isNaN(date?.getTime?.())) {
    return "";
  }

  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatMonth(dateValue) {
  const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  if (Number.isNaN(date?.getTime?.())) {
    return "";
  }

  return new Intl.DateTimeFormat("uz-UZ", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatTime(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string" && value.length >= 5) {
    return value.slice(0, 5);
  }

  return value;
}

export function formatRelativeTime(dateValue) {
  const date = new Date(dateValue);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(1, Math.round(diffMs / 60000));

  if (diffMinutes < 60) {
    return `${diffMinutes} daqiqa oldin`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} soat oldin`;
  }

  const diffDays = Math.round(diffHours / 24);
  return `${diffDays} kun oldin`;
}

export function formatWeekday(value, t) {
  return t(`weekday.${value}`, value);
}
