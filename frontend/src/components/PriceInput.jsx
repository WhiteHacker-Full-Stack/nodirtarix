export function normalizePrice(value) {
  return String(value || "").replace(/\D/g, "");
}

export function formatPriceInput(value) {
  const digits = normalizePrice(value);
  if (!digits) {
    return "";
  }
  return new Intl.NumberFormat("ru-RU").format(Number(digits)).replace(/\u00a0/g, " ");
}

export function PriceInput({ value, onChange, className = "", ...props }) {
  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={formatPriceInput(value)}
      onChange={(event) => onChange(normalizePrice(event.target.value))}
      className={className}
    />
  );
}
