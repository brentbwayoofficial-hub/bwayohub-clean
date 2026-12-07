import type { AppState, Category, Priority, SessionLog, SessionStatus } from "@/lib/types";
import { addDays, mondayOf, timeToMinutes, weekdayOf, weekNumberFor, type NairobiNow } from "@/lib/time";

export interface SessionInstance {
  key: string;
  date: string;
  start: string;
  end: string;
  title: string;
  category: Category;
  priority: Priority;
  optional: boolean;
  source: "template" | "extra";
  templateId?: string;
  extraId?: string;
  originKey?: string;
  originLabel?: string;
  planId?: string;
  log?: SessionLog;
  status: SessionStatus;
  durationMin: number;
}

export function instanceKey(templateId: string, date: string): string {
  return `${templateId}@${date}`;
}

export function deriveStatus(
  date: string,
  end: string,
  log: SessionLog | undefined,
  now: NairobiNow,
  programmeStart: string,
): SessionStatus {
  if (log?.status === "completed") return "completed";
  if (log?.status === "rescheduled") return "rescheduled";
  if (log?.status === "postponed") return "postponed";
  if (log?.status === "in_progress") return "in_progress";
  const inProgramme = date >= mondayOf(programmeStart);
  const past = date < now.date || (date === now.date && timeToMinutes(end) <= now.minutes);
  if (inProgramme && past) return "missed";
  return "upcoming";
}

/** Whether template sessions should be generated for this date. */
export function dateInProgramme(state: AppState, date: string): boolean {
  const start = mondayOf(state.settings.programmeStart);
  return date >= start && date <= state.settings.holidayEnd;
}

export function instancesForDate(state: AppState, date: string, now: NairobiNow): SessionInstance[] {
  const wd = weekdayOf(date);
  const list: SessionInstance[] = [];
  if (dateInProgramme(state, date)) {
    for (const t of state.templates) {
      if (t.day !== wd) continue;
      const key = instanceKey(t.id, date);
      const log = state.logs[key];
      list.push({
        key, date, start: t.start, end: t.end, title: t.title, category: t.category, priority: t.priority,
        optional: t.optional, source: "template", templateId: t.id, log,
        status: deriveStatus(date, t.end, log, now, state.settings.programmeStart),
        durationMin: timeToMinutes(t.end) - timeToMinutes(t.start),
      });
    }
  }
  for (const x of state.extraSessions) {
    if (x.date !== date) continue;
    const key = `x:${x.id}`;
    const log = state.logs[key];
    list.push({
      key, date, start: x.start, end: x.end, title: x.title, category: x.category, priority: x.priority,
      optional: x.optional, source: "extra", extraId: x.id, originKey: x.originKey, originLabel: x.originLabel,
      planId: x.planId, log,
      status: deriveStatus(date, x.end, log, now, state.settings.programmeStart),
      durationMin: timeToMinutes(x.end) - timeToMinutes(x.start),
    });
  }
  return list.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
}

export function instancesForRange(state: AppState, from: string, to: string, now: NairobiNow): SessionInstance[] {
  const out: SessionInstance[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(...instancesForDate(state, d, now));
  return out;
}

export function weekDates(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export interface WeekStats {
  week: number;
  monday: string;
  total: number;
  scheduled: number;
  completed: number;
  missed: number;
  rescheduled: number;
  postponed: number;
  upcoming: number;
  inProgress: number;
  percent: number;
}

export function weekStats(state: AppState, monday: string, now: NairobiNow): WeekStats {
  const inst = instancesForRange(state, monday, addDays(monday, 6), now);
  const count = (s: SessionStatus) => inst.filter((i) => i.status === s).length;
  const rescheduled = count("rescheduled");
  const postponed = count("postponed");
  const scheduled = inst.length - rescheduled - postponed;
  const completed = count("completed");
  return {
    week: weekNumberFor(monday, state.settings.programmeStart),
    monday,
    total: inst.length,
    scheduled,
    completed,
    missed: count("missed"),
    rescheduled,
    postponed,
    upcoming: count("upcoming"),
    inProgress: count("in_progress"),
    percent: scheduled ? Math.round((completed / scheduled) * 100) : 0,
  };
}

export function programmeWeeks(state: AppState): { week: number; monday: string }[] {
  const start = mondayOf(state.settings.programmeStart);
  const out: { week: number; monday: string }[] = [];
  for (let w = 1; w <= 5; w++) out.push({ week: w, monday: addDays(start, (w - 1) * 7) });
  return out;
}

export function nextSession(state: AppState, now: NairobiNow, horizonDays = 21): SessionInstance | undefined {
  for (let i = 0; i <= horizonDays; i++) {
    const d = addDays(now.date, i);
    const inst = instancesForDate(state, d, now).filter((x) => x.status === "upcoming" || x.status === "in_progress");
    const candidate = inst.find((x) => i > 0 || timeToMinutes(x.end) > now.minutes);
    if (candidate) return candidate;
  }
  return undefined;
}

export function upcomingSessions(state: AppState, now: NairobiNow, days = 7, limit = 8): SessionInstance[] {
  const out: SessionInstance[] = [];
  for (let i = 0; i <= days && out.length < limit; i++) {
    const d = addDays(now.date, i);
    for (const x of instancesForDate(state, d, now)) {
      if (x.status !== "upcoming" && x.status !== "in_progress") continue;
      if (i === 0 && timeToMinutes(x.end) <= now.minutes) continue;
      out.push(x);
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function allProgrammeInstances(state: AppState, now: NairobiNow): SessionInstance[] {
  const start = mondayOf(state.settings.programmeStart);
  const end = state.settings.holidayEnd > start ? state.settings.holidayEnd : addDays(start, 34);
  const upTo = end < now.date ? end : now.date;
  if (upTo < start) return [];
  return instancesForRange(state, start, upTo, now);
}

export function currentWeek(state: AppState, now: NairobiNow): number {
  return weekNumberFor(now.date, state.settings.programmeStart);
}

export function clampWeek(week: number): number {
  return Math.min(5, Math.max(1, week));
}

/** Checks whether a proposed slot collides with any active session on that date. */
export function slotConflicts(state: AppState, date: string, start: string, end: string, now: NairobiNow, ignoreKey?: string): SessionInstance[] {
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  return instancesForDate(state, date, now).filter((i) => {
    if (i.key === ignoreKey) return false;
    if (i.status === "rescheduled" || i.status === "postponed") return false;
    return timeToMinutes(i.start) < e && s < timeToMinutes(i.end);
  });
}

export const STATUS_META: Record<SessionStatus, { label: string; className: string; dot: string }> = {
  upcoming: { label: "Upcoming", className: "text-sky-300 bg-sky-500/10 ring-sky-400/30", dot: "bg-sky-400" },
  in_progress: { label: "In progress", className: "text-amber-300 bg-amber-500/10 ring-amber-400/30", dot: "bg-amber-400 animate-pulse" },
  completed: { label: "Completed", className: "text-emerald-300 bg-emerald-500/10 ring-emerald-400/30", dot: "bg-emerald-400" },
  missed: { label: "Missed", className: "text-rose-300 bg-rose-500/10 ring-rose-400/30", dot: "bg-rose-400" },
  rescheduled: { label: "Rescheduled", className: "text-violet-300 bg-violet-500/10 ring-violet-400/30", dot: "bg-violet-400" },
  postponed: { label: "Postponed", className: "text-slate-300 bg-slate-500/10 ring-slate-400/30", dot: "bg-slate-400" },
};
