"use client";

import { useSyncExternalStore } from "react";
import type {
  AppState, Assessment, ChallengeState, ConflictReport, ExtraSession, MistakeEntry,
  PracticeQuestion, ProjectSubmission, RecoveryPlan, RecoveryWindow, Resource,
  SessionLog, SessionTemplate, Settings, TopicStatus, WeeklyReport,
} from "@/lib/types";
import { DEFAULT_RECOVERY_WINDOWS, DEFAULT_TEMPLATES } from "@/lib/data/timetable";
import { DEFAULT_RESOURCES } from "@/lib/data/content";
import { isValidDate, uid } from "@/lib/time";

export const STORAGE_KEY = "nextlevel-hub-state";
export const STATE_VERSION = 1;

export function createDefaultState(): AppState {
  return {
    version: STATE_VERSION,
    settings: {
      programmeStart: "2026-11-30",
      holidayEnd: "2027-01-03",
      theme: "nebula",
      sidebarCollapsed: false,
    },
    templates: DEFAULT_TEMPLATES.map((t) => ({ ...t })),
    logs: {},
    extraSessions: [],
    recoveryWindows: DEFAULT_RECOVERY_WINDOWS.map((w) => ({ ...w })),
    conflicts: [],
    plans: [],
    math: { baseline: 30, assessments: [], practice: [], mistakes: [], topicStatus: {} },
    lessons: {},
    trackNotes: {},
    webProjects: {},
    challenges: {},
    cyber: { checklist: {}, phishing: {}, weeklyNotes: {} },
    resources: DEFAULT_RESOURCES.map((r) => ({ ...r })),
    reports: [],
  };
}

const SERVER_SNAPSHOT: AppState = createDefaultState();

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Merge a possibly partial / older saved state onto fresh defaults. */
export function normalizeState(raw: unknown): AppState {
  const d = createDefaultState();
  if (!isObject(raw)) return d;
  const r = raw as Partial<AppState> & Record<string, unknown>;
  const settings: Settings = { ...d.settings, ...(isObject(r.settings) ? (r.settings as Partial<Settings>) : {}) };
  if (!isValidDate(String(settings.programmeStart))) settings.programmeStart = d.settings.programmeStart;
  if (!isValidDate(String(settings.holidayEnd)) || settings.holidayEnd <= settings.programmeStart) settings.holidayEnd = d.settings.holidayEnd;
  if (!["nebula", "cyber", "aurora", "daylight"].includes(String(settings.theme))) settings.theme = "nebula";
  settings.sidebarCollapsed = Boolean(settings.sidebarCollapsed);
  const math = { ...d.math, ...(isObject(r.math) ? (r.math as Partial<AppState["math"]>) : {}) };
  const cyber = { ...d.cyber, ...(isObject(r.cyber) ? (r.cyber as Partial<AppState["cyber"]>) : {}) };
  return {
    version: STATE_VERSION,
    settings,
    templates: Array.isArray(r.templates) && r.templates.length ? (r.templates as SessionTemplate[]) : d.templates,
    logs: isObject(r.logs) ? (r.logs as AppState["logs"]) : {},
    extraSessions: Array.isArray(r.extraSessions) ? (r.extraSessions as ExtraSession[]) : [],
    recoveryWindows: Array.isArray(r.recoveryWindows) ? (r.recoveryWindows as RecoveryWindow[]) : d.recoveryWindows,
    conflicts: Array.isArray(r.conflicts) ? (r.conflicts as ConflictReport[]) : [],
    plans: Array.isArray(r.plans) ? (r.plans as RecoveryPlan[]) : [],
    math: {
      baseline: typeof math.baseline === "number" ? math.baseline : 30,
      assessments: Array.isArray(math.assessments) ? math.assessments : [],
      practice: Array.isArray(math.practice) ? math.practice : [],
      mistakes: Array.isArray(math.mistakes) ? math.mistakes : [],
      topicStatus: isObject(math.topicStatus) ? math.topicStatus : {},
    },
    lessons: isObject(r.lessons) ? (r.lessons as AppState["lessons"]) : {},
    trackNotes: isObject(r.trackNotes) ? (r.trackNotes as AppState["trackNotes"]) : {},
    webProjects: isObject(r.webProjects) ? (r.webProjects as AppState["webProjects"]) : {},
    challenges: isObject(r.challenges) ? (r.challenges as AppState["challenges"]) : {},
    cyber: {
      checklist: isObject(cyber.checklist) ? cyber.checklist : {},
      phishing: isObject(cyber.phishing) ? cyber.phishing : {},
      weeklyNotes: isObject(cyber.weeklyNotes) ? cyber.weeklyNotes : {},
    },
    resources: Array.isArray(r.resources) ? (r.resources as Resource[]) : d.resources,
    reports: Array.isArray(r.reports) ? (r.reports as WeeklyReport[]) : [],
  };
}

let state: AppState = SERVER_SNAPSHOT;
let hydrated = false;
const listeners = new Set<() => void>();

function loadFromStorage(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

function ensureHydrated() {
  if (hydrated || typeof window === "undefined") return;
  state = loadFromStorage();
  hydrated = true;
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    toast("Storage is full. Remove some screenshots or export a backup.", "error");
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function getState(): AppState {
  ensureHydrated();
  return state;
}

export function setState(updater: (s: AppState) => AppState) {
  ensureHydrated();
  state = updater(state);
  persist();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, () => SERVER_SNAPSHOT);
}

/* ---------------- Toasts (transient, not persisted) ---------------- */
export interface Toast { id: string; message: string; kind: "success" | "error" | "info" }
let toasts: Toast[] = [];
const toastListeners = new Set<() => void>();
export function toast(message: string, kind: Toast["kind"] = "success") {
  const t = { id: uid("t"), message, kind };
  toasts = [...toasts, t];
  toastListeners.forEach((l) => l());
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    toastListeners.forEach((l) => l());
  }, 3200);
}
export function useToasts(): Toast[] {
  return useSyncExternalStore(
    (l) => { toastListeners.add(l); return () => toastListeners.delete(l); },
    () => toasts,
    () => toasts,
  );
}

/* ---------------- Actions ---------------- */
const nowIso = () => new Date().toISOString();

export const actions = {
  updateSettings(patch: Partial<Settings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },

  /* timetable templates */
  updateTemplate(id: string, patch: Partial<SessionTemplate>) {
    setState((s) => ({ ...s, templates: s.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
  },
  addTemplate(t: Omit<SessionTemplate, "id">) {
    setState((s) => ({ ...s, templates: [...s.templates, { ...t, id: uid("tpl") }] }));
  },
  removeTemplate(id: string) {
    setState((s) => ({ ...s, templates: s.templates.filter((t) => t.id !== id) }));
  },
  resetTemplates() {
    setState((s) => ({ ...s, templates: DEFAULT_TEMPLATES.map((t) => ({ ...t })) }));
  },

  /* session logs */
  setLog(key: string, patch: Partial<SessionLog>) {
    setState((s) => ({ ...s, logs: { ...s.logs, [key]: { ...(s.logs[key] ?? {}), ...patch } } }));
  },
  clearLogStatus(key: string) {
    setState((s) => {
      const prev = s.logs[key] ?? {};
      const next: SessionLog = { notes: prev.notes };
      return { ...s, logs: { ...s.logs, [key]: next } };
    });
  },
  startSession(key: string) {
    actions.setLog(key, { status: "in_progress", startedAt: nowIso(), finishedAt: undefined });
  },
  finishSession(key: string) {
    actions.setLog(key, { status: "completed", finishedAt: nowIso() });
  },
  completeSession(key: string) {
    actions.setLog(key, { status: "completed", finishedAt: nowIso() });
  },

  /* extra (one-off) sessions */
  addExtraSession(x: Omit<ExtraSession, "id">): string {
    const id = uid("x");
    setState((s) => ({ ...s, extraSessions: [...s.extraSessions, { ...x, id }] }));
    return id;
  },
  updateExtraSession(id: string, patch: Partial<ExtraSession>) {
    setState((s) => ({ ...s, extraSessions: s.extraSessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  },
  removeExtraSession(id: string) {
    setState((s) => {
      const logs = { ...s.logs };
      delete logs[`x:${id}`];
      return { ...s, extraSessions: s.extraSessions.filter((x) => x.id !== id), logs };
    });
  },
  /** Manually move a session instance to a new slot. */
  rescheduleSession(opts: { originKey: string; title: string; category: ExtraSession["category"]; priority: ExtraSession["priority"]; optional: boolean; originLabel: string; date: string; start: string; end: string }) {
    const id = uid("x");
    setState((s) => ({
      ...s,
      extraSessions: [...s.extraSessions, { id, date: opts.date, start: opts.start, end: opts.end, title: opts.title, category: opts.category, priority: opts.priority, optional: opts.optional, originKey: opts.originKey, originLabel: opts.originLabel }],
      logs: { ...s.logs, [opts.originKey]: { ...(s.logs[opts.originKey] ?? {}), status: "rescheduled", movedTo: { date: opts.date, start: opts.start, end: opts.end } } },
    }));
    return id;
  },
  undoReschedule(originKey: string) {
    setState((s) => {
      const logs = { ...s.logs };
      const prev = logs[originKey];
      logs[originKey] = { notes: prev?.notes };
      const removed = s.extraSessions.filter((x) => x.originKey === originKey && !x.planId);
      removed.forEach((x) => delete logs[`x:${x.id}`]);
      return { ...s, logs, extraSessions: s.extraSessions.filter((x) => !(x.originKey === originKey && !x.planId)) };
    });
  },

  /* recovery windows */
  addRecoveryWindow(w: Omit<RecoveryWindow, "id">) {
    setState((s) => ({ ...s, recoveryWindows: [...s.recoveryWindows, { ...w, id: uid("rw") }] }));
  },
  updateRecoveryWindow(id: string, patch: Partial<RecoveryWindow>) {
    setState((s) => ({ ...s, recoveryWindows: s.recoveryWindows.map((w) => (w.id === id ? { ...w, ...patch } : w)) }));
  },
  removeRecoveryWindow(id: string) {
    setState((s) => ({ ...s, recoveryWindows: s.recoveryWindows.filter((w) => w.id !== id) }));
  },

  /* conflicts & plans */
  addConflict(c: Omit<ConflictReport, "id" | "createdAt">): string {
    const id = uid("cf");
    setState((s) => ({ ...s, conflicts: [{ ...c, id, createdAt: nowIso() }, ...s.conflicts] }));
    return id;
  },
  removeConflict(id: string) {
    setState((s) => ({ ...s, conflicts: s.conflicts.filter((c) => c.id !== id), plans: s.plans.filter((p) => p.conflictId !== id || p.status === "applied") }));
  },
  savePlan(plan: RecoveryPlan) {
    setState((s) => ({
      ...s,
      plans: [plan, ...s.plans.filter((p) => !(p.conflictId === plan.conflictId && p.status === "proposed"))],
      conflicts: s.conflicts.map((c) => (c.id === plan.conflictId ? { ...c, planId: plan.id } : c)),
    }));
  },
  applyPlan(planId: string) {
    setState((s) => {
      const plan = s.plans.find((p) => p.id === planId);
      if (!plan || plan.status === "applied") return s;
      const logs = { ...s.logs };
      const previousLogs: Record<string, SessionLog | undefined> = {};
      const extras: ExtraSession[] = [];
      for (const m of plan.moves) {
        previousLogs[m.originKey] = logs[m.originKey];
        const id = uid("x");
        extras.push({ id, date: m.toDate, start: m.toStart, end: m.toEnd, title: m.title, category: m.category, priority: m.priority, optional: false, originKey: m.originKey, originLabel: `Recovered from ${m.fromDate}`, planId });
        logs[m.originKey] = { ...(logs[m.originKey] ?? {}), status: "rescheduled", movedTo: { date: m.toDate, start: m.toStart, end: m.toEnd }, planId };
      }
      for (const p of plan.postponed) {
        previousLogs[p.originKey] = logs[p.originKey];
        logs[p.originKey] = { ...(logs[p.originKey] ?? {}), status: "postponed", planId };
      }
      return {
        ...s,
        logs,
        extraSessions: [...s.extraSessions, ...extras],
        plans: s.plans.map((p) => (p.id === planId ? { ...p, status: "applied", appliedExtraIds: extras.map((e) => e.id), previousLogs } : p)),
      };
    });
  },
  undoPlan(planId: string) {
    setState((s) => {
      const plan = s.plans.find((p) => p.id === planId);
      if (!plan || plan.status !== "applied") return s;
      const logs = { ...s.logs };
      const prev = plan.previousLogs ?? {};
      for (const key of Object.keys(prev)) {
        if (prev[key]) logs[key] = prev[key]!;
        else delete logs[key];
      }
      (plan.appliedExtraIds ?? []).forEach((id) => delete logs[`x:${id}`]);
      return {
        ...s,
        logs,
        extraSessions: s.extraSessions.filter((x) => x.planId !== planId),
        plans: s.plans.map((p) => (p.id === planId ? { ...p, status: "undone" } : p)),
      };
    });
  },
  rejectPlan(planId: string) {
    setState((s) => ({ ...s, plans: s.plans.map((p) => (p.id === planId ? { ...p, status: "rejected" } : p)) }));
  },

  /* mathematics */
  addAssessment(a: Omit<Assessment, "id">) {
    setState((s) => ({ ...s, math: { ...s.math, assessments: [...s.math.assessments, { ...a, id: uid("as") }].sort((x, y) => x.date.localeCompare(y.date)) } }));
  },
  removeAssessment(id: string) {
    setState((s) => ({ ...s, math: { ...s.math, assessments: s.math.assessments.filter((a) => a.id !== id) } }));
  },
  addPractice(p: Omit<PracticeQuestion, "id">) {
    setState((s) => ({ ...s, math: { ...s.math, practice: [{ ...p, id: uid("pq") }, ...s.math.practice] } }));
  },
  updatePractice(id: string, patch: Partial<PracticeQuestion>) {
    setState((s) => ({ ...s, math: { ...s.math, practice: s.math.practice.map((p) => (p.id === id ? { ...p, ...patch } : p)) } }));
  },
  removePractice(id: string) {
    setState((s) => ({ ...s, math: { ...s.math, practice: s.math.practice.filter((p) => p.id !== id) } }));
  },
  addMistake(m: Omit<MistakeEntry, "id">) {
    setState((s) => ({ ...s, math: { ...s.math, mistakes: [{ ...m, id: uid("mk") }, ...s.math.mistakes] } }));
  },
  removeMistake(id: string) {
    setState((s) => ({ ...s, math: { ...s.math, mistakes: s.math.mistakes.filter((m) => m.id !== id) } }));
  },
  setTopicStatus(topic: string, status: TopicStatus) {
    setState((s) => ({ ...s, math: { ...s.math, topicStatus: { ...s.math.topicStatus, [topic]: status } } }));
  },

  /* lessons / tracks */
  toggleLesson(key: string) {
    setState((s) => ({ ...s, lessons: { ...s.lessons, [key]: !s.lessons[key] } }));
  },
  setTrackNote(key: string, text: string) {
    setState((s) => ({ ...s, trackNotes: { ...s.trackNotes, [key]: text } }));
  },

  /* web projects */
  updateWebProject(week: number, patch: Partial<ProjectSubmission>) {
    setState((s) => {
      const prev: ProjectSubmission = s.webProjects[week] ?? { liveUrl: "", repoUrl: "", notes: "", screenshots: [], completed: false };
      return { ...s, webProjects: { ...s.webProjects, [week]: { ...prev, ...patch } } };
    });
  },

  /* challenges */
  updateChallenge(week: number, patch: Partial<ChallengeState>) {
    setState((s) => {
      const prev: ChallengeState = s.challenges[week] ?? { tasks: {}, notes: "", difficulties: "", evidence: [], completed: false };
      return { ...s, challenges: { ...s.challenges, [week]: { ...prev, ...patch } } };
    });
  },
  toggleChallengeTask(week: number, taskId: string) {
    setState((s) => {
      const prev: ChallengeState = s.challenges[week] ?? { tasks: {}, notes: "", difficulties: "", evidence: [], completed: false };
      return { ...s, challenges: { ...s.challenges, [week]: { ...prev, tasks: { ...prev.tasks, [taskId]: !prev.tasks[taskId] } } } };
    });
  },

  /* cyber */
  toggleCyberCheck(id: string) {
    setState((s) => ({ ...s, cyber: { ...s.cyber, checklist: { ...s.cyber.checklist, [id]: !s.cyber.checklist[id] } } }));
  },
  answerPhishing(id: string, answer: "phishing" | "legitimate", correct: boolean) {
    setState((s) => ({ ...s, cyber: { ...s.cyber, phishing: { ...s.cyber.phishing, [id]: { answer, correct } } } }));
  },
  resetPhishing() {
    setState((s) => ({ ...s, cyber: { ...s.cyber, phishing: {} } }));
  },
  setCyberNote(week: number, text: string) {
    setState((s) => ({ ...s, cyber: { ...s.cyber, weeklyNotes: { ...s.cyber.weeklyNotes, [week]: text } } }));
  },

  /* resources */
  addResource(r: Omit<Resource, "id" | "builtIn">) {
    setState((s) => ({ ...s, resources: [...s.resources, { ...r, id: uid("res"), builtIn: false }] }));
  },
  updateResource(id: string, patch: Partial<Resource>) {
    setState((s) => ({ ...s, resources: s.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  },
  removeResource(id: string) {
    setState((s) => ({ ...s, resources: s.resources.filter((r) => r.id !== id) }));
  },

  /* reports */
  addReport(r: Omit<WeeklyReport, "id">) {
    setState((s) => ({ ...s, reports: [{ ...r, id: uid("rep") }, ...s.reports] }));
  },
  removeReport(id: string) {
    setState((s) => ({ ...s, reports: s.reports.filter((r) => r.id !== id) }));
  },

  /* data management */
  exportJSON(): string {
    return JSON.stringify({ app: "NEXTLEVEL HUB", exportedAt: nowIso(), state: getState() }, null, 2);
  },
  importJSON(text: string): { ok: true } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(text);
      const candidate = isObject(parsed) && isObject(parsed.state) ? parsed.state : parsed;
      if (!isObject(candidate) || !("settings" in candidate || "templates" in candidate || "logs" in candidate)) {
        return { ok: false, error: "This file does not look like a NEXTLEVEL HUB backup." };
      }
      const next = normalizeState(candidate);
      setState(() => next);
      return { ok: true };
    } catch {
      return { ok: false, error: "Invalid JSON file." };
    }
  },
  replaceState(next: AppState) {
    setState(() => normalizeState(next));
  },
  resetAll() {
    setState(() => createDefaultState());
  },
};
