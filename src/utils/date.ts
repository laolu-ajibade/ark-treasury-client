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
