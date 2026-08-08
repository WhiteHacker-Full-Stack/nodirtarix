export function formatCurrencyUzs(value, t = null) {
  return `${new Intl.NumberFormat("uz-UZ").format(Number(value || 0))} ${t ? t("currencyUzs") : "so'm"}`;
}
