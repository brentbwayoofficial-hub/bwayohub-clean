import type { AppState } from "@/lib/types";
import { ROBOTICS_TRACKS, WEB_TRACKS, CYBER_TRACK, WEB_PROJECTS, type Track } from "@/lib/data/curriculum";
import { CHALLENGES, CYBER_CHECKLIST } from "@/lib/data/content";
import { allProgrammeInstances, programmeWeeks, weekStats, type WeekStats } from "@/lib/schedule";
import type { NairobiNow } from "@/lib/time";

export interface Ratio { done: number; total: number; percent: number }

const ratio = (done: number, total: number): Ratio => ({ done, total, percent: total ? Math.round((done / total) * 100) : 0 });

export function lessonKey(trackId: string, week: number, index: number): string {
  return `${trackId}:${week}:${index}`;
}

export function trackWeekProgress(state: AppState, track: Track, week: number): Ratio {
  const w = track.weeks.find((x) => x.week === week);
  if (!w) return ratio(0, 0);
  const done = w.lessons.filter((_, i) => state.lessons[lessonKey(track.id, week, i)]).length;
  return ratio(done, w.lessons.length);
}

export function trackProgress(state: AppState, track: Track): Ratio {
  let done = 0;
  let total = 0;
  for (const w of track.weeks) {
    total += w.lessons.length;
    done += w.lessons.filter((_, i) => state.lessons[lessonKey(track.id, w.week, i)]).length;
  }
  return ratio(done, total);
}

export function roboticsProgress(state: AppState): Ratio {
  const parts = ROBOTICS_TRACKS.map((t) => trackProgress(state, t));
  return ratio(parts.reduce((a, p) => a + p.done, 0), parts.reduce((a, p) => a + p.total, 0));
}

export function webProgress(state: AppState): Ratio {
  const parts = WEB_TRACKS.map((t) => trackProgress(state, t));
  const projectsDone = WEB_PROJECTS.filter((p) => state.webProjects[p.week]?.completed).length;
  return ratio(parts.reduce((a, p) => a + p.done, 0) + projectsDone, parts.reduce((a, p) => a + p.total, 0) + WEB_PROJECTS.length);
}

export function cyberProgress(state: AppState): Ratio {
  const lessons = trackProgress(state, CYBER_TRACK);
  const checks = CYBER_CHECKLIST.filter((c) => state.cyber.checklist[c.id]).length;
  return ratio(lessons.done + checks, lessons.total + CYBER_CHECKLIST.length);
}

export function projectsCompleted(state: AppState): Ratio {
  return ratio(CHALLENGES.filter((c) => state.challenges[c.week]?.completed).length, CHALLENGES.length);
}

export function mathSummary(state: AppState) {
  const sorted = [...state.math.assessments].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.length ? sorted[sorted.length - 1] : undefined;
  const best = sorted.reduce<number | undefined>((m, a) => (m === undefined || a.score > m ? a.score : m), undefined);
  const average = sorted.length ? Math.round(sorted.reduce((s, a) => s + a.score, 0) / sorted.length) : undefined;
  return {
    baseline: state.math.baseline,
    latest,
    best,
    average,
    improvement: latest ? latest.score - state.math.baseline : undefined,
    count: sorted.length,
    series: [
      { label: "Baseline", score: state.math.baseline, date: "" },
      ...sorted.map((a) => ({ label: `W${a.week}`, score: a.score, date: a.date })),
    ],
  };
}

export function weakTopics(state: AppState): string[] {
  return Object.entries(state.math.topicStatus).filter(([, s]) => s === "difficult").map(([t]) => t);
}

export function allWeekStats(state: AppState, now: NairobiNow): WeekStats[] {
  return programmeWeeks(state).map((w) => weekStats(state, w.monday, now));
}

export function activityTotals(state: AppState, now: NairobiNow) {
  const inst = allProgrammeInstances(state, now);
  const count = (s: string) => inst.filter((i) => i.status === s).length;
  const rescheduledKeys = Object.values(state.logs).filter((l) => l.status === "rescheduled").length;
  return {
    completed: count("completed"),
    missed: count("missed"),
    rescheduled: rescheduledKeys,
    postponed: Object.values(state.logs).filter((l) => l.status === "postponed").length,
    scheduledSoFar: inst.filter((i) => i.status !== "rescheduled" && i.status !== "postponed").length,
  };
}

export function overallProgress(state: AppState, now: NairobiNow) {
  const weeks = allWeekStats(state, now);
  const relevant = weeks.filter((w) => w.monday <= now.date);
  const weeklyAvg = relevant.length ? Math.round(relevant.reduce((a, w) => a + w.percent, 0) / relevant.length) : 0;
  return {
    weeks,
    weeklyAvg,
    robotics: roboticsProgress(state),
    web: webProgress(state),
    cyber: cyberProgress(state),
    projects: projectsCompleted(state),
    math: mathSummary(state),
    activity: activityTotals(state, now),
  };
}
