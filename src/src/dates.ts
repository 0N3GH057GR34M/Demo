// EventEntity.Date is an EF datetime2 without an offset, so the API exchanges naive
// local timestamps. These helpers stay on the string form to keep the browser from
// shifting a value through a timezone conversion on the way in or out.

/** "2026-12-20T18:30:00" -> "2026-12-20T18:30", the format <input type="datetime-local"> expects. */
export function toDateTimeLocalValue(isoDate: string): string {
  return isoDate.slice(0, 16);
}

/** "2026-12-20T18:30" -> "2026-12-20T18:30:00" for a create/update payload. */
export function toIsoDateTime(dateTimeLocalValue: string): string {
  return dateTimeLocalValue.length === 16 ? `${dateTimeLocalValue}:00` : dateTimeLocalValue;
}

/** "2026-12-20T18:30:00" -> "2026-12-20 18:30" for a table cell. */
export function formatEventDate(isoDate: string): string {
  return isoDate.slice(0, 16).replace('T', ' ');
}
