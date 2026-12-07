import type { AppState, ConflictReport, PlanMove, PlanPostponement, RecoveryPlan } from "@/lib/types";
import { instancesForDate, type SessionInstance } from "@/lib/schedule";
import {
  addDays, dayName, formatDate, formatTime, minutesToTime, mondayOf, timeToMinutes, uid, weekdayOf,
  type NairobiNow,
} from "@/lib/time";
import { LATEST_STUDY_END, EARLIEST_STUDY } from "@/lib/data/timetable";

const HORIZON_DAYS = 14;
const MAX_RECOVERED_PER_DAY = 3;
const STEP_MIN = 30;

interface Interval { start: number; end: number }

interface CandidateBlock {
  date: string;
  start: number;
  end: number;
  windowLabel: string;
}

function blockedByConflict(c: ConflictReport): Interval | "all-day" {
  if (c.startTime && c.durationHours && c.durationHours > 0) {
    const s = timeToMinutes(c.startTime);
    return { start: s, end: Math.min(24 * 60, s + Math.round(c.durationHours * 60)) };
  }
  return "all-day";
}

/** Sessions on the event date that the conflict makes impossible. */
export function affectedInstances(state: AppState, conflict: ConflictReport, now: NairobiNow): SessionInstance[] {
  return instancesForDate(state, conflict.date, now).filter(
    (i) => conflict.affectedKeys.includes(i.key) && !["completed", "rescheduled", "postponed"].includes(i.status),
  );
}

/** Suggest which sessions overlap an event time (used by the conflict form). */
export function sessionsOverlappingEvent(instances: SessionInstance[], startTime?: string, durationHours?: number): string[] {
  if (!startTime || !durationHours) return instances.map((i) => i.key);
  const s = timeToMinutes(startTime);
  const e = s + Math.round(durationHours * 60);
  return instances.filter((i) => timeToMinutes(i.start) < e && s < timeToMinutes(i.end)).map((i) => i.key);
}

export function generateRecoveryPlan(state: AppState, conflict: ConflictReport, now: NairobiNow): RecoveryPlan {
  const explanations: string[] = [];
  const recommendations: string[] = [];
  const moves: PlanMove[] = [];
  const postponed: PlanPostponement[] = [];

  const missed = affectedInstances(state, conflict, now).sort(
    (a, b) => a.priority - b.priority || timeToMinutes(a.start) - timeToMinutes(b.start),
  );

  explanations.push(
    `${conflict.description || "A personal event"} on ${formatDate(conflict.date, { weekday: true })} affects ${missed.length} learning session${missed.length === 1 ? "" : "s"}.`,
  );

  if (missed.length === 0) {
    return { id: uid("plan"), conflictId: conflict.id, createdAt: new Date().toISOString(), status: "proposed", moves, postponed, explanations: [...explanations, "Nothing needs to move — the affected sessions are already completed or rescheduled."], recommendations };
  }

  /* ---- occupied intervals: everything already on the calendar + other reported events ---- */
  const occupied = new Map<string, Interval[]>();
  const push = (date: string, iv: Interval) => occupied.set(date, [...(occupied.get(date) ?? []), iv]);
  const firstDate = conflict.date < now.date ? now.date : conflict.date;
  for (let i = 0; i <= HORIZON_DAYS; i++) {
    const d = addDays(firstDate, i);
    for (const inst of instancesForDate(state, d, now)) {
      if (inst.status === "rescheduled" || inst.status === "postponed") continue;
      if (missed.some((m) => m.key === inst.key)) continue; // these are being moved
      push(d, { start: timeToMinutes(inst.start), end: timeToMinutes(inst.end) });
    }
  }
  const fullyBlockedDates = new Set<string>();
  for (const c of state.conflicts) {
    const b = blockedByConflict(c);
    if (b === "all-day") fullyBlockedDates.add(c.date);
    else push(c.date, b);
  }
  {
    const b = blockedByConflict(conflict);
    if (b === "all-day") fullyBlockedDates.add(conflict.date);
    else push(conflict.date, b);
  }

  /* ---- candidate blocks from windows the student explicitly marked available ---- */
  const windows = state.recoveryWindows.filter((w) => w.available);
  if (windows.length === 0) {
    explanations.push("No recovery windows are marked as available, so nothing can be rescheduled automatically.");
    recommendations.push("Mark at least one recovery window as available (for example Saturday morning) and generate the plan again.");
  } else {
    explanations.push(
      `Only the ${windows.length} recovery window${windows.length === 1 ? "" : "s"} you marked available ${windows.length === 1 ? "was" : "were"} considered: ${windows.map((w) => `${w.label} (${formatTime(w.start)}–${formatTime(w.end)})`).join(", ")}.`,
    );
  }

  const latestEnd = timeToMinutes(LATEST_STUDY_END);
  const earliestStart = timeToMinutes(EARLIEST_STUDY);
  const candidates: CandidateBlock[] = [];
  for (let i = 0; i <= HORIZON_DAYS; i++) {
    const d = addDays(firstDate, i);
    if (d > state.settings.holidayEnd) break;
    if (fullyBlockedDates.has(d)) continue;
    const wd = weekdayOf(d);
    for (const w of windows) {
      const matches = w.day === wd || (w.day === 0 && wd <= 5);
      if (!matches) continue;
      const ws = Math.max(timeToMinutes(w.start), earliestStart);
      const we = Math.min(timeToMinutes(w.end), latestEnd);
      if (we <= ws) continue;
      candidates.push({ date: d, start: ws, end: we, windowLabel: w.label });
    }
  }
  candidates.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);

  const perDay = new Map<string, number>();
  const weekMonday = mondayOf(conflict.date);
  const weekFriday = addDays(weekMonday, 4);

  const isFree = (date: string, s: number, e: number) =>
    !(occupied.get(date) ?? []).some((iv) => iv.start < e && s < iv.end);

  const findSlot = (duration: number, preferBefore?: string): { date: string; start: number; end: number; label: string } | undefined => {
    const search = (limitDate?: string) => {
      for (const c of candidates) {
        if (limitDate && c.date > limitDate) continue;
        if ((perDay.get(c.date) ?? 0) >= MAX_RECOVERED_PER_DAY) continue;
        for (let s = c.start; s + duration <= c.end; s += STEP_MIN) {
          if (c.date === now.date && s < now.minutes) continue;
          if (c.date < now.date) break;
          const e = s + duration;
          if (e > latestEnd) break;
          if (isFree(c.date, s, e)) return { date: c.date, start: s, end: e, label: c.windowLabel };
        }
      }
      return undefined;
    };
    return (preferBefore ? search(preferBefore) : undefined) ?? search();
  };

  const priorityReason = (inst: SessionInstance, slotLabel: string, date: string) => {
    const when = `${dayName(weekdayOf(date))} ${formatDate(date)} (${slotLabel})`;
    switch (inst.priority) {
      case 1: return `Mathematics is protected, so it takes the earliest free recovery slot: ${when}.`;
      case 2: return `Project work feeds this week's deadline, so it was placed ${date <= weekFriday ? "before Friday's review" : "at the first slot after the deadline — the deadline shifts slightly"}: ${when}.`;
      case 3: return `Core lesson moved to the next available window after higher-priority work: ${when}.`;
      default: return `Optional activity placed in remaining space: ${when}.`;
    }
  };

  for (const inst of missed) {
    const slot = findSlot(inst.durationMin, inst.priority <= 2 ? weekFriday : undefined);
    if (slot) {
      occupied.set(slot.date, [...(occupied.get(slot.date) ?? []), { start: slot.start, end: slot.end }]);
      perDay.set(slot.date, (perDay.get(slot.date) ?? 0) + 1);
      moves.push({
        originKey: inst.key, title: inst.title, category: inst.category, priority: inst.priority,
        fromDate: inst.date, fromStart: inst.start, fromEnd: inst.end,
        toDate: slot.date, toStart: minutesToTime(slot.start), toEnd: minutesToTime(slot.end),
        reason: priorityReason(inst, slot.label, slot.date),
      });
    } else {
      let reason: string;
      if (windows.length === 0) reason = "No recovery windows available.";
      else if (inst.optional || inst.priority === 4) reason = "Optional activity carried forward — no free recovery time remained after protecting higher-priority sessions.";
      else if (inst.priority === 1) reason = "No free recovery slot could be found. Mathematics should not be dropped — add another recovery window.";
      else if (inst.priority === 2) reason = "No free slot before or after the deadline. Reduce this week's project scope or extend the deadline.";
      else reason = "Insufficient recovery time this fortnight. Fold this lesson into next week's session for the same track.";
      postponed.push({ originKey: inst.key, title: inst.title, category: inst.category, priority: inst.priority, fromDate: inst.date, fromStart: inst.start, reason });
    }
  }

  /* ---- summary explanations ---- */
  if (moves.length) {
    explanations.push(`${moves.length} session${moves.length === 1 ? " was" : "s were"} rescheduled into free recovery time. Existing sessions stay where they are — nothing is double-booked.`);
  }
  explanations.push(`Study is never placed after ${formatTime(LATEST_STUDY_END)} or before ${formatTime(EARLIEST_STUDY)}, and at most ${MAX_RECOVERED_PER_DAY} recovered sessions are added to any single day, so sleep and rest are protected.`);
  if (postponed.length) {
    explanations.push(`${postponed.length} session${postponed.length === 1 ? "" : "s"} could not fit and ${postponed.length === 1 ? "is" : "are"} postponed instead.`);
    const nonOptional = postponed.filter((p) => p.priority !== 4);
    if (nonOptional.length) {
      recommendations.push("There is not enough recovery time this fortnight: reduce this week's workload, keep Mathematics and the project deliverables, and carry optional activities forward.");
    }
    if (postponed.some((p) => p.priority === 1)) {
      recommendations.push("A Mathematics session is postponed. Consider adding one more recovery window so it can be recovered.");
    }
    if (postponed.some((p) => p.priority === 2)) {
      recommendations.push("Project time is postponed. Trim the project scope to the essential deliverables for this week.");
    }
  }
  if (moves.some((m) => m.priority === 2 && m.toDate > weekFriday)) {
    recommendations.push("Some project work now lands after Friday. Treat the following Monday as the revised deadline for that deliverable.");
  }

  return {
    id: uid("plan"),
    conflictId: conflict.id,
    createdAt: new Date().toISOString(),
    status: "proposed",
    moves,
    postponed,
    explanations,
    recommendations,
  };
}

/** Pure preview of what the state would look like with the plan applied (not persisted). */
export function previewPlanState(state: AppState, plan: RecoveryPlan): AppState {
  if (plan.status === "applied") return state;
  const logs = { ...state.logs };
  const extras = [...state.extraSessions];
  plan.moves.forEach((m, idx) => {
    extras.push({ id: `preview_${plan.id}_${idx}`, date: m.toDate, start: m.toStart, end: m.toEnd, title: m.title, category: m.category, priority: m.priority, optional: false, originKey: m.originKey, originLabel: `Recovered from ${m.fromDate}`, planId: plan.id });
    logs[m.originKey] = { ...(logs[m.originKey] ?? {}), status: "rescheduled", movedTo: { date: m.toDate, start: m.toStart, end: m.toEnd }, planId: plan.id };
  });
  plan.postponed.forEach((p) => {
    logs[p.originKey] = { ...(logs[p.originKey] ?? {}), status: "postponed", planId: plan.id };
  });
  return { ...state, logs, extraSessions: extras };
}
