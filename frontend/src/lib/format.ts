import i18n from "./i18n";

function locale() {
  return i18n.language === "ar" ? "ar-EG" : "en-GB";
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat(locale()).format(n);
}

export function formatBytes(bytes: number): string {
  const ar = i18n.language === "ar";
  const units = ar ? ["بايت", "ك.ب", "م.ب", "ج.ب"] : ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(value)} ${units[unit]}`;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(locale(), {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat(locale(), { style: "percent", maximumFractionDigits: 0 }).format(value / 100);
}

/**
 * A calendar date (YYYY-MM-DD, no time zone) at the precision the source gives:
 * exact → day month year, month → month year, year → year. Never shifts the day.
 */
export function formatCalendarDate(iso: string, precision: "exact" | "month" | "year" | "approximate" | "unknown"): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const opts: Intl.DateTimeFormatOptions =
    precision === "year"
      ? { year: "numeric", timeZone: "UTC" }
      : precision === "month"
        ? { month: "long", year: "numeric", timeZone: "UTC" }
        : { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat(locale(), opts).format(date);
}

export function formatDateRange(
  start: string,
  end: string | null,
  precision: "exact" | "month" | "year" | "approximate" | "unknown",
): string {
  const a = formatCalendarDate(start, precision);
  if (!end || end === start) return a;
  return `${a} – ${formatCalendarDate(end, precision)}`;
}
