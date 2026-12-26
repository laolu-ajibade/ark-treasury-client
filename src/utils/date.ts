const WAT_OFFSET_MS = 3_600_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatWatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const wat = new Date(date.getTime() + WAT_OFFSET_MS);
  const day = String(wat.getUTCDate()).padStart(2, "0");
  const month = MONTHS[wat.getUTCMonth()];
  const year = wat.getUTCFullYear();
  const hours = String(wat.getUTCHours()).padStart(2, "0");
  const minutes = String(wat.getUTCMinutes()).padStart(2, "0");

  return `${day} ${month} ${year} ${hours}:${minutes} WAT`;
}

export function toWatDateKey(dateValue: string): string {
  const watMatch = /^(\d{2})\s+([A-Za-z]{3})\s+(\d{4})/.exec(dateValue.trim());
  if (watMatch) {
    const monthIndex = MONTHS.indexOf(watMatch[2]);
    if (monthIndex !== -1) {
      return `${watMatch[3]}-${String(monthIndex + 1).padStart(2, "0")}-${watMatch[1]}`;
    }
  }
  const ms = new Date(dateValue).getTime();
  if (Number.isNaN(ms)) return "";
  return new Date(ms + WAT_OFFSET_MS).toISOString().slice(0, 10);
}

export function isWithinWatDateRange(isoString: string, dateFrom: string, dateTo: string): boolean {
  if (!dateFrom && !dateTo) return true;
  const key = toWatDateKey(isoString);
  if (!key) return false;
  if (dateFrom && key < dateFrom) return false;
  if (dateTo && key > dateTo) return false;
  return true;
}
