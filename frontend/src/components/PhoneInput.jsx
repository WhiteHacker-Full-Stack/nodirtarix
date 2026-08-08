const PHONE_PREFIX = "+998";

export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const localDigits = digits.startsWith("998") ? digits.slice(3, 12) : digits.slice(0, 9);
  return localDigits ? `${PHONE_PREFIX}${localDigits}` : "";
}

export function formatPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const localDigits = digits.startsWith("998") ? digits.slice(3, 12) : digits.slice(0, 9);
  const groups = [
    localDigits.slice(0, 2),
    localDigits.slice(2, 5),
    localDigits.slice(5, 7),
    localDigits.slice(7, 9)
  ].filter(Boolean);

  return groups.length ? `${PHONE_PREFIX} ${groups.join(" ")}` : `${PHONE_PREFIX} `;
}

export function PhoneInput({ value, onChange, className = "", required = false, ...props }) {
  const handleChange = (event) => {
    onChange(normalizePhone(event.target.value));
  };

  return (
    <input
      {...props}
      type="tel"
      value={formatPhone(value)}
      onChange={handleChange}
      onFocus={() => {
        if (!value) {
          onChange("");
        }
      }}
      className={className}
      required={required}
    />
  );
}
