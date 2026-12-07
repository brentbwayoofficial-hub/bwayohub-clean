"use client";

import { useMemo, useState } from "react";
import { Activity, CalendarCheck, ClipboardList, Copy, Download, FileText, Repeat, Sigma, Trash2, Trophy, XCircle } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { downloadText, useNow } from "@/lib/hooks";
import { overallProgress, trackProgress, weakTopics } from "@/lib/progress";
import { clampWeek, currentWeek, instancesForRange, programmeWeeks } from "@/lib/schedule";
import { CYBER_TRACK, MATH_PATH, ROBOTICS_TRACKS, WEB_PROJECTS, WEB_TRACKS } from "@/lib/data/curriculum";
import { CHALLENGES } from "@/lib/data/content";
import { addDays, formatDate, formatDateTime } from "@/lib/time";
import { ActivityDonut, MathProgressChart, TrackBarChart, WeeklyCompletionChart, WeeklyPercentLine } from "@/components/charts";
import { Button, Card, EmptyState, Field, PageHeader, Select, StatCard, Textarea } from "@/components/ui";

export default function ProgressPage() {
  const state = useAppState();
  const now = useNow();
  const p = useMemo(() => overallProgress(state, now), [state, now]);
  const tracks = useMemo(() => [
    ...ROBOTICS_TRACKS.map((t) => ({ name: t.title, percent: trackProgress(state, t).percent, color: "#22d3ee" })),
    ...WEB_TRACKS.map((t) => ({ name: t.title, percent: trackProgress(state, t).percent, color: "#38bdf8" })),
    { name: "Cybersecurity", percent: trackProgress(state, CYBER_TRACK).percent, color: "#34d399" },
  ], [state]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Performance monitoring" title="Progress Tracker" subtitle="Every chart is calculated from sessions you completed, scores you entered and projects you marked done." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Maths latest" value={p.math.latest ? `${p.math.latest.score}%` : "—"} sub={p.math.latest ? `${p.math.improvement! >= 0 ? "+" : ""}${p.math.improvement} vs baseline` : `Baseline ${p.math.baseline}%`} icon={<Sigma size={18} />} accent="#a78bfa" />
        <StatCard label="Weekly completion" value={`${p.weeklyAvg}%`} sub="average across started weeks" icon={<CalendarCheck size={18} />} accent="#f59e0b" progress={p.weeklyAvg} />
        <StatCard label="Projects" value={`${p.projects.done}/5`} sub="challenges completed" icon={<Trophy size={18} />} accent="#e879f9" progress={p.projects.percent} />
        <StatCard label="Sessions completed" value={p.activity.completed} sub={`of ${p.activity.scheduledSoFar} scheduled so far`} icon={<Activity size={18} />} accent="#34d399" />
        <StatCard label="Missed" value={p.activity.missed} sub="sessions not completed" icon={<XCircle size={18} />} accent="#fb7185" />
        <StatCard label="Rescheduled" value={p.activity.rescheduled} sub={`${p.activity.postponed} postponed`} icon={<Repeat size={18} />} accent="#a78bfa" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Mathematics performance" subtitle="Recorded assessment scores" icon={<Sigma size={18} />}><MathProgressChart series={p.math.series} baseline={p.math.baseline} /></Card>
        <Card title="Weekly learning completion" subtitle="Sessions completed vs missed per programme week" icon={<CalendarCheck size={18} />}><WeeklyCompletionChart weeks={p.weeks} /></Card>
        <Card title="Completion trend" subtitle="Percentage of scheduled sessions completed each week"><WeeklyPercentLine weeks={p.weeks} /></Card>
        <Card title="Track progress" subtitle="Robotics, HTML/CSS and cybersecurity lesson completion"><TrackBarChart items={tracks} /></Card>
        <Card title="Activity breakdown" subtitle="All programme sessions to date"><ActivityDonut completed={p.activity.completed} missed={p.activity.missed} rescheduled={p.activity.rescheduled} upcoming={Math.max(0, p.activity.scheduledSoFar - p.activity.completed - p.activity.missed)} /></Card>
        <Card title="Completed projects" icon={<Trophy size={18} />}>
          <div className="space-y-2">
            {CHALLENGES.map((c) => {
              const s = state.challenges[c.week];
              const w = state.webProjects[c.week];
              return (
                <div key={c.week} className="flex items-center justify-between rounded-xl border border-line bg-surface2/40 px-3 py-2 text-sm">
                  <div><p className="font-medium text-ink">{c.code} · {c.title}</p><p className="text-xs text-muted">Web project: {WEB_PROJECTS[c.week - 1].title} {w?.completed ? "✓" : "– open"}</p></div>
                  <span className={s?.completed ? "text-xs font-semibold text-emerald-300" : "text-xs text-muted"}>{s?.completed ? `Completed ${s.completedAt ? formatDate(s.completedAt.slice(0, 10)) : ""}` : `${c.tasks.filter((t) => s?.tasks[t.id]).length}/${c.tasks.length} tasks`}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <ReportGenerator />
    </div>
  );
}

function ReportGenerator() {
  const state = useAppState();
  const now = useNow();
  const [week, setWeek] = useState(clampWeek(currentWeek(state, now)));
  const [goals, setGoals] = useState("");
  const [extraDifficulties, setExtraDifficulties] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  const build = () => {
    const monday = programmeWeeks(state)[week - 1].monday;
    const sunday = addDays(monday, 6);
    const inst = instancesForRange(state, monday, sunday, now);
    const completed = inst.filter((i) => i.status === "completed");
    const missed = inst.filter((i) => i.status === "missed");
    const upcoming = inst.filter((i) => i.status === "upcoming" || i.status === "in_progress");
    const rescheduled = inst.filter((i) => i.status === "rescheduled");
    const postponed = inst.filter((i) => i.status === "postponed");
    const assessments = state.math.assessments.filter((a) => a.week === week);
    const challenge = CHALLENGES[week - 1];
    const cs = state.challenges[week];
    const tasksDone = challenge.tasks.filter((t) => cs?.tasks[t.id]);
    const tasksOpen = challenge.tasks.filter((t) => !cs?.tasks[t.id]);
    const web = state.webProjects[week];
    const weak = weakTopics(state);
    const mistakesThisWeek = state.math.mistakes.filter((m) => m.date >= monday && m.date <= sunday);
    const nextMath = MATH_PATH[Math.min(4, week)];
    const nextChallenge = CHALLENGES[Math.min(4, week)];

    const lines: string[] = [];
    lines.push(`NEXTLEVEL HUB — WEEKLY REPORT · WEEK ${week}`);
    lines.push(`${formatDate(monday, { weekday: true })} – ${formatDate(sunday, { weekday: true })} · generated ${formatDateTime(new Date().toISOString())} EAT`);
    lines.push("");
    lines.push("1. WHAT WAS COMPLETED");
    lines.push(completed.length ? completed.map((c) => `  ✓ ${formatDate(c.date)} ${c.title}`).join("\n") : "  (no sessions marked complete this week)");
    if (tasksDone.length) lines.push(`  Challenge tasks done: ${tasksDone.map((t) => t.label).join("; ")}`);
    if (web?.completed) lines.push(`  Web project completed: ${WEB_PROJECTS[week - 1].title}`);
    lines.push("");
    lines.push("2. WHAT REMAINS UNFINISHED");
    lines.push(missed.length ? missed.map((c) => `  ✗ Missed: ${formatDate(c.date)} ${c.title}`).join("\n") : "  No missed sessions.");
    if (upcoming.length) lines.push(`  Still scheduled: ${upcoming.map((u) => u.title).join("; ")}`);
    if (rescheduled.length) lines.push(`  Rescheduled: ${rescheduled.map((u) => u.title).join("; ")}`);
    if (postponed.length) lines.push(`  Postponed: ${postponed.map((u) => u.title).join("; ")}`);
    if (tasksOpen.length) lines.push(`  Open challenge tasks: ${tasksOpen.map((t) => t.label).join("; ")}`);
    lines.push("");
    lines.push("3. MATHEMATICS ASSESSMENT PERFORMANCE");
    lines.push(`  Baseline: ${state.math.baseline}%`);
    lines.push(assessments.length ? assessments.map((a) => `  Week ${a.week} (${formatDate(a.date)}): ${a.score}% — ${a.topic}${a.notes ? ` · ${a.notes}` : ""}`).join("\n") : "  No assessment score recorded for this week.");
    if (mistakesThisWeek.length) lines.push(`  Mistake journal entries this week: ${mistakesThisWeek.length} (${[...new Set(mistakesThisWeek.map((m) => m.topic))].join(", ")})`);
    if (weak.length) lines.push(`  Topics marked difficult: ${weak.join(", ")}`);
    lines.push("");
    lines.push("4. COMPLETED PROJECTS");
    lines.push(`  ${challenge.code} ${challenge.title}: ${cs?.completed ? "COMPLETED" : `in progress (${tasksDone.length}/${challenge.tasks.length} tasks)`}`);
    lines.push(`  Web project — ${WEB_PROJECTS[week - 1].title}: ${web?.completed ? "completed" : "open"}${web?.liveUrl ? ` · ${web.liveUrl}` : ""}${web?.repoUrl ? ` · ${web.repoUrl}` : ""}`);
    lines.push("");
    lines.push("5. DIFFICULTIES ENCOUNTERED");
    const diffs = [cs?.difficulties?.trim(), extraDifficulties.trim()].filter(Boolean);
    lines.push(diffs.length ? diffs.map((d) => `  • ${d}`).join("\n") : "  (none recorded)");
    lines.push("");
    lines.push("6. GOALS FOR THE COMING WEEK");
    if (goals.trim()) lines.push(`  • ${goals.trim().split("\n").join("\n  • ")}`);
    lines.push(`  • Mathematics focus: ${nextMath.title} (${nextMath.topics.join(", ")})`);
    lines.push(`  • Next challenge: ${nextChallenge.code} ${nextChallenge.title}`);
    if (missed.length) lines.push(`  • Recover ${missed.length} missed session${missed.length === 1 ? "" : "s"} using the Recovery Planner`);
    const text = lines.join("\n");
    setPreview(text);
    actions.addReport({ week, generatedAt: new Date().toISOString(), goals, difficulties: diffs.join(" | "), content: text });
    toast("Weekly report generated and saved");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title="Weekly report generator" subtitle="Compiles real data from this week into a shareable summary." icon={<FileText size={18} />}>
        <div className="space-y-3">
          <Field label="Programme week"><Select value={week} onChange={(e) => setWeek(Number(e.target.value))}>{[1, 2, 3, 4, 5].map((w) => <option key={w} value={w}>Week {w}</option>)}</Select></Field>
          <Field label="Additional difficulties (optional)"><Textarea value={extraDifficulties} onChange={(e) => setExtraDifficulties(e.target.value)} placeholder="Anything else that made the week hard" /></Field>
          <Field label="Goals for the coming week" hint="One goal per line."><Textarea value={goals} onChange={(e) => setGoals(e.target.value)} placeholder={"Score above 45% on Friday's assessment\nFinish the traffic-light circuit"} /></Field>
          <Button className="w-full" icon={<ClipboardList size={15} />} onClick={build}>Generate report</Button>
        </div>
      </Card>
      <Card title={preview ? "Report preview" : "Saved reports"} className="lg:col-span-2" actions={preview && (
        <>
          <Button size="sm" variant="secondary" icon={<Copy size={13} />} onClick={async () => { try { await navigator.clipboard.writeText(preview); toast("Copied to clipboard"); } catch { toast("Clipboard unavailable — use download", "error"); } }}>Copy</Button>
          <Button size="sm" variant="secondary" icon={<Download size={13} />} onClick={() => downloadText(`nextlevel-week-${week}-report.txt`, preview, "text/plain")}>Download</Button>
          <Button size="sm" variant="ghost" onClick={() => setPreview(null)}>Back to list</Button>
        </>
      )}>
        {preview ? (
          <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-base2/60 p-4 font-mono text-xs leading-relaxed text-ink">{preview}</pre>
        ) : state.reports.length === 0 ? (
          <EmptyState compact icon={<FileText size={20} />} title="No reports yet" description="Generate your first weekly report to review what you achieved and set goals." />
        ) : (
          <div className="space-y-2">
            {state.reports.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface2/40 px-3 py-2 text-sm">
                <div><p className="font-medium text-ink">Week {r.week} report</p><p className="text-xs text-muted">{formatDateTime(r.generatedAt)}</p></div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => { setWeek(r.week); setPreview(r.content); }}>View</Button>
                  <Button size="sm" variant="ghost" icon={<Download size={13} />} onClick={() => downloadText(`nextlevel-week-${r.week}-report.txt`, r.content, "text/plain")}>Download</Button>
                  <Button size="sm" variant="ghost" icon={<Trash2 size={13} />} onClick={() => actions.removeReport(r.id)}>Delete</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
