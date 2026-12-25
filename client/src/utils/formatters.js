
export function formatRescueRate(value) {
  const rate = Number(value || 0);
  const percentage = rate <= 1 ? rate * 100 : rate;

  return `${percentage.toFixed(1)}%`;
}

export function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDisplayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return String(value);
}
