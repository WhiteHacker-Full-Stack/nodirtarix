export function formatTimeAgo(dateString, t = null) {
  const now = new Date();
  const then = new Date(dateString);
  const diffMs = now.getTime() - then.getTime();
  const diffMinutes = Math.max(1, Math.floor(diffMs / 60000));

  if (diffMinutes < 60) {
    return t ? t("minutesAgo", { count: diffMinutes }) : `${diffMinutes} daqiqa oldin`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return t ? t("hoursAgo", { count: diffHours }) : `${diffHours} soat oldin`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return t ? t("daysAgo", { count: diffDays }) : `${diffDays} kun oldin`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  return t ? t("monthsAgo", { count: diffMonths }) : `${diffMonths} oy oldin`;
}
