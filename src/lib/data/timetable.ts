import type { Category, RecoveryWindow, SessionTemplate } from "@/lib/types";

/**
 * Preloaded five-day timetable. Priorities drive the Recovery Planner:
 * 1 = Mathematics (protected), 2 = project / deadline work,
 * 3 = core technology lessons, 4 = optional / can be carried forward.
 */
export const DEFAULT_TEMPLATES: SessionTemplate[] = [
  // Monday
  { id: "mon-math", day: 1, start: "08:00", end: "09:00", title: "Mathematics — New Concepts", category: "mathematics", priority: 1, optional: false },
  { id: "mon-tinkercad", day: 1, start: "15:30", end: "16:30", title: "Tinkercad Circuits", category: "robotics", priority: 3, optional: false },
  { id: "mon-html", day: 1, start: "17:30", end: "18:30", title: "HTML", category: "web", priority: 3, optional: false },
  // Tuesday
  { id: "tue-math", day: 2, start: "08:00", end: "09:00", title: "Mathematics — Practice Questions", category: "mathematics", priority: 1, optional: false },
  { id: "tue-coglabs", day: 2, start: "15:30", end: "16:30", title: "CogLabs and AI Robotics", category: "robotics", priority: 3, optional: false },
  { id: "tue-css", day: 2, start: "17:30", end: "18:30", title: "CSS", category: "web", priority: 3, optional: false },
  // Wednesday
  { id: "wed-math", day: 3, start: "08:00", end: "09:00", title: "Mathematics — Problem Solving", category: "mathematics", priority: 1, optional: false },
  { id: "wed-3d", day: 3, start: "15:30", end: "16:30", title: "3D Design", category: "robotics", priority: 3, optional: false },
  { id: "wed-cyber", day: 3, start: "17:30", end: "18:30", title: "Cybersecurity", category: "cybersecurity", priority: 3, optional: false },
  // Thursday
  { id: "thu-math", day: 4, start: "08:00", end: "09:00", title: "Mathematics — Weak Topics", category: "mathematics", priority: 1, optional: false },
  { id: "thu-resources", day: 4, start: "15:30", end: "16:30", title: "Teacher-Recommended Learning Resources", category: "resources", priority: 4, optional: true },
  { id: "thu-project", day: 4, start: "17:30", end: "18:30", title: "HTML and CSS Project Development", category: "project", priority: 2, optional: false },
  // Friday
  { id: "fri-math", day: 5, start: "08:00", end: "09:00", title: "Mathematics — Weekly Assessment", category: "mathematics", priority: 1, optional: false },
  { id: "fri-robotics", day: 5, start: "15:30", end: "16:30", title: "Robotics Weekly Challenge", category: "project", priority: 2, optional: false },
  { id: "fri-review", day: 5, start: "17:30", end: "18:30", title: "Weekly Project Completion and Review", category: "project", priority: 2, optional: false },
];

/** Suggested recovery windows. They stay OFF until the student explicitly marks them available. */
export const DEFAULT_RECOVERY_WINDOWS: RecoveryWindow[] = [
  { id: "rw-sat-morning", label: "Saturday morning", day: 6, start: "09:00", end: "12:00", available: false },
  { id: "rw-sat-afternoon", label: "Saturday afternoon", day: 6, start: "14:00", end: "16:00", available: false },
  { id: "rw-sun-afternoon", label: "Sunday afternoon", day: 7, start: "15:00", end: "17:00", available: false },
  { id: "rw-mon-evening", label: "Monday evening", day: 1, start: "19:00", end: "20:00", available: false },
  { id: "rw-tue-evening", label: "Tuesday evening", day: 2, start: "19:00", end: "20:00", available: false },
  { id: "rw-wed-evening", label: "Wednesday evening", day: 3, start: "19:00", end: "20:00", available: false },
  { id: "rw-thu-evening", label: "Thursday evening", day: 4, start: "19:00", end: "20:00", available: false },
  { id: "rw-weekday-midmorning", label: "Weekday late morning (Mon–Fri)", day: 0, start: "10:00", end: "12:00", available: false },
];

export const CATEGORY_META: Record<Category, { label: string; color: string; bg: string; ring: string; chart: string }> = {
  mathematics: { label: "Mathematics", color: "text-violet-300", bg: "bg-violet-500/15", ring: "ring-violet-400/40", chart: "#a78bfa" },
  robotics: { label: "Robotics", color: "text-cyan-300", bg: "bg-cyan-500/15", ring: "ring-cyan-400/40", chart: "#22d3ee" },
  web: { label: "Web Development", color: "text-sky-300", bg: "bg-sky-500/15", ring: "ring-sky-400/40", chart: "#38bdf8" },
  cybersecurity: { label: "Cybersecurity", color: "text-emerald-300", bg: "bg-emerald-500/15", ring: "ring-emerald-400/40", chart: "#34d399" },
  project: { label: "Project", color: "text-fuchsia-300", bg: "bg-fuchsia-500/15", ring: "ring-fuchsia-400/40", chart: "#e879f9" },
  resources: { label: "Resources", color: "text-amber-300", bg: "bg-amber-500/15", ring: "ring-amber-400/40", chart: "#fbbf24" },
};

export const PRIORITY_LABEL: Record<number, string> = {
  1: "Protected",
  2: "Deadline",
  3: "Core",
  4: "Optional",
};

/** Study must never be scheduled late at night. Windows must sit inside this range. */
export const EARLIEST_STUDY = "06:00";
export const LATEST_STUDY_END = "21:30";
