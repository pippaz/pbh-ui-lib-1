export function isValidDate(value: unknown): value is Date { return value instanceof Date && Number.isFinite(value.getTime()); }
export function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return isValidDate(date) ? date : null;
}
export function startOfDay(value: Date): Date {
  const date = new Date(value.getTime()); date.setHours(0, 0, 0, 0); return date;
}
export function formatIsoDate(value: Date): string {
  return isValidDate(value) ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}` : '';
}
