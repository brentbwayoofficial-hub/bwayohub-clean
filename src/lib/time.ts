/**
 * Date helpers that operate in the Africa/Nairobi timezone (UTC+3, no DST).
 * Dates are passed around as "YYYY-MM-DD" strings and times as "HH:MM".
 */
export const TIMEZONE = "Africa/Nairobi";
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;

export interface NairobiNow {
  date: string;
  minutes: number;
  weekday: number; // ISO 1-7
  timeLabel: string;
  iso: string;
}

export function nairobiNow(at: Date = new Date()): NairobiNow {
  const shifted = new Date(at.getTime() + NAIROBI_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = shifted.getUTCMonth() + 1;
  const d = shifted.getUTCDate();
  const minutes = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  const jsDay = shifted.getUTCDay();
  return {
    date: `${y}-${pad(m)}-${pad(d)}`,
    minutes,
    weekday: jsDay === 0 ? 7 : jsDay,
    timeLabel: formatTime(minutesToTime(minutes)),
    iso: at.toISOString(),
  };
}

export function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toUTCDate(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function fromUTCDate(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(date: string, days: number): string {
  const d = toUTCDate(date);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUTCDate(d);
}

export function diffDays(a: string, b: string): number {
  return Math.round((toUTCDate(a).getTime() - toUTCDate(b).getTime()) / 86400000);
}

/** ISO weekday 1 (Mon) - 7 (Sun) */
export function weekdayOf(date: string): number {
  const js = toUTCDate(date).getUTCDay();
  return js === 0 ? 7 : js;
}

export function mondayOf(date: string): string {
  return addDays(date, 1 - weekdayOf(date));
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = toUTCDate(date);
  return !isNaN(d.getTime()) && fromUTCDate(d) === date;
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function minutesToTime(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${pad(h)}:${pad(m)}`;
}

export function formatTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${pad(m)} ${suffix}`;
}

export function formatRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

const DAY_NAMES = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function dayName(weekday: number): string {
  return DAY_NAMES[weekday] ?? "";
}

export function dayShort(weekday: number): string {
  return DAY_SHORT[weekday] ?? "";
}

export function formatDate(date: string, opts: { weekday?: boolean; long?: boolean } = {}): string {
  if (!isValidDate(date)) return date;
  const d = toUTCDate(date);
  const month = opts.long ? MONTHS_LONG[d.getUTCMonth()] : MONTHS[d.getUTCMonth()];
  const base = `${d.getUTCDate()} ${month} ${d.getUTCFullYear()}`;
  if (opts.weekday) return `${opts.long ? dayName(weekdayOf(date)) : dayShort(weekdayOf(date))}, ${base}`;
  return base;
}

export function formatDateTime(iso: string): string {
  const n = nairobiNow(new Date(iso));
  return `${formatDate(n.date)} ${n.timeLabel}`;
}

/** Programme week number for a date (1-based). Negative/zero = before start. */
export function weekNumberFor(date: string, programmeStart: string): number {
  const start = mondayOf(programmeStart);
  return Math.floor(diffDays(date, start) / 7) + 1;
}

export function mondayOfWeek(week: number, programmeStart: string): string {
  return addDays(mondayOf(programmeStart), (week - 1) * 7);
}

export function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return timeToMinutes(aStart) < timeToMinutes(bEnd) && timeToMinutes(bStart) < timeToMinutes(aEnd);
}

export function relativeDay(date: string, today: string): string {
  const diff = diffDays(date, today);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1 && diff < 7) return dayName(weekdayOf(date));
  return formatDate(date, { weekday: true });
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
