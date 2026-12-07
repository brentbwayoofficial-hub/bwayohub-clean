"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bot, CalendarDays, Code2, Flame, Rocket, ShieldCheck, Sigma, Sparkles, Target, Timer, Trophy } from "lucide-react";
import { useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { clampWeek, currentWeek, instancesForDate, nextSession, programmeWeeks, upcomingSessions, weekStats, type SessionInstance } from "@/lib/schedule";
import { overallProgress } from "@/lib/progress";
import { CHALLENGES, MOTIVATION } from "@/lib/data/content";
import { addDays, diffDays, formatDate, formatTime, mondayOf, relativeDay, timeToMinutes, toUTCDate } from "@/lib/time";
import { SessionCard, SessionModal } from "@/components/SessionCard";
import { WeeklyCompletionChart } from "@/components/charts";
import { Badge, Button, Card, EmptyState, ProgressBar, StatCard } from "@/components/ui";

export default function DashboardPage() {
  const state = useAppState();
  const now = useNow();
  const [open, setOpen] = useState<SessionInstance | null>(null);

  const week = currentWeek(state, now);
  const today = instancesForDate(state, now.date, now);
  const next = nextSession(state, now);
  const upcoming = upcomingSessions(state, now, 7, 6);
  const progress = overallProgress(state, now);
  const thisWeek = weekStats(state, mondayOf(now.date), now);

  const challengeWeek = clampWeek(week);
  const challenge = CHALLENGES[challengeWeek - 1];
  const challengeState = state.challenges[challengeWeek];
  const challengeTasksDone = challenge.tasks.filter((t) => challengeState?.tasks[t.id]).length;
  const deadline = addDays(programmeWeeks(state)[challengeWeek - 1].monday, 4);
  const daysToDeadline = diffDays(deadline, now.date);

  const motivation = MOTIVATION[Math.floor(toUTCDate(now.date).getTime() / 86400000) % MOTIVATION.length];

  const nextCountdown = (() => {
    if (!next) return "";
    const dayDiff = diffDays(next.date, now.date);
    const minDiff = dayDiff * 1440 + timeToMinutes(next.start) - now.minutes;
    if (next.status === "in_progress") return "In progress now";
    if (minDiff <= 0) return "Starting now";
    if (minDiff < 60) return `Starts in ${minDiff} min`;
    if (minDiff < 1440) return `Starts in ${Math.floor(minDiff / 60)} h ${minDiff % 60} min`;
    return `${relativeDay(next.date, now.date)} at ${formatTime(next.start)}`;
  })();

  const deadlines = programmeWeeks(state)
    .map((w) => ({ week: w.week, date: addDays(w.monday, 4), title: CHALLENGES[w.week - 1].title, done: !!state.challenges[w.week]?.completed }))
    .filter((d) => d.date >= now.date && !d.done)
    .slice(0, 2);

  const programmeLabel = week < 1
    ? `Programme starts ${formatDate(mondayOf(state.settings.programmeStart), { weekday: true })}`
    : week > 5 ? "Programme complete — keep the habit going" : `Week ${week} of 5 · Holiday ends ${formatDate(state.settings.holidayEnd)}`;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="card-glow grid-bg relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-card md:p-8 animate-rise">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-accent2/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent"><Sparkles size={12} /> Learn · Build · Experiment · Improve</p>
            <h1 className="text-3xl font-black tracking-tight text-ink md:text-4xl">Welcome to <span className="text-gradient">NEXTLEVEL HUB</span></h1>
            <p className="mt-2 text-base text-muted">Your personal learning journey towards Grade 11.</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-ink/80"><CalendarDays size={15} className="text-accent2" /> {formatDate(now.date, { weekday: true, long: true })} · {now.timeLabel} EAT · {programmeLabel}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/timetable"><Button icon={<CalendarDays size={16} />}>Open timetable</Button></Link>
            <Link href="/recovery"><Button variant="secondary">Recovery Planner</Button></Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stagger grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Mathematics" value={`${progress.math.baseline}%`} sub={progress.math.latest ? `Latest: ${progress.math.latest.score}% (${progress.math.improvement! >= 0 ? "+" : ""}${progress.math.improvement})` : "Baseline · no assessments yet"} icon={<Sigma size={18} />} accent="#a78bfa" progress={progress.math.latest?.score ?? progress.math.baseline} />
        <StatCard label="This week" value={`${thisWeek.percent}%`} sub={`${thisWeek.completed}/${thisWeek.scheduled} sessions completed`} icon={<Flame size={18} />} accent="#f59e0b" progress={thisWeek.percent} />
        <StatCard label="Projects" value={`${progress.projects.done}/${progress.projects.total}`} sub="weekly challenges completed" icon={<Trophy size={18} />} accent="#e879f9" progress={progress.projects.percent} />
        <StatCard label="Robotics" value={`${progress.robotics.percent}%`} sub={`${progress.robotics.done}/${progress.robotics.total} lessons`} icon={<Bot size={18} />} accent="#22d3ee" progress={progress.robotics.percent} />
        <StatCard label="Web Dev" value={`${progress.web.percent}%`} sub={`${progress.web.done}/${progress.web.total} items`} icon={<Code2 size={18} />} accent="#38bdf8" progress={progress.web.percent} />
        <StatCard label="Cybersecurity" value={`${progress.cyber.percent}%`} sub={`${progress.cyber.done}/${progress.cyber.total} items`} icon={<ShieldCheck size={18} />} accent="#34d399" progress={progress.cyber.percent} />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Today's schedule */}
        <Card title="Today's Schedule" subtitle={formatDate(now.date, { weekday: true })} icon={<CalendarDays size={18} />} className="xl:col-span-2" actions={<Link href="/timetable" className="text-xs font-semibold text-accent2 hover:underline">Full timetable →</Link>}>
          {today.length === 0 ? (
            <EmptyState compact icon={<CalendarDays size={20} />} title={week < 1 ? "Programme hasn't started yet" : "Nothing scheduled today"} description={week < 1 ? `Your first session is on ${formatDate(mondayOf(state.settings.programmeStart), { weekday: true })}. Use the time to explore the labs.` : "Weekends are free unless you have added recovery sessions. Rest well or explore a lab."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {today.map((s) => <SessionCard key={s.key} s={s} onOpen={setOpen} />)}
            </div>
          )}
        </Card>

        {/* Next session + motivation */}
        <div className="space-y-6">
          <Card title="Next Learning Session" icon={<Timer size={18} />} glow>
            {next ? (
              <div>
                <p className="text-lg font-bold text-ink">{next.title}</p>
                <p className="mt-1 text-sm text-muted">{formatDate(next.date, { weekday: true })} · {formatTime(next.start)} – {formatTime(next.end)}</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-accent/15 px-3 py-1.5 text-sm font-semibold text-accent"><Rocket size={14} /> {nextCountdown}</p>
                <div className="mt-4"><Button size="sm" className="w-full" onClick={() => setOpen(next)}>Open session</Button></div>
              </div>
            ) : (
              <EmptyState compact title="No upcoming sessions" description="Check your programme dates in Settings." />
            )}
          </Card>

          <Card className="bg-gradient-to-br from-accent/20 via-surface to-accent2/10">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/20 text-accent"><Sparkles size={18} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Daily motivation</p>
                <p className="mt-1 text-sm font-medium leading-relaxed text-ink">{motivation}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Weekly project */}
        <Card title="Weekly Project" subtitle={`${challenge.code} · ${challenge.title}`} icon={<Target size={18} />}>
          <div className="flex items-center justify-between">
            <Badge tone={challengeState?.completed ? "success" : daysToDeadline < 0 ? "danger" : daysToDeadline <= 1 ? "warning" : "info"}>
              {challengeState?.completed ? "Completed" : daysToDeadline < 0 ? `Deadline passed ${Math.abs(daysToDeadline)}d ago` : daysToDeadline === 0 ? "Due today" : `Due in ${daysToDeadline} day${daysToDeadline === 1 ? "" : "s"}`}
            </Badge>
            <span className="text-xs text-muted">Deadline {formatDate(deadline, { weekday: true })}</span>
          </div>
          <p className="mt-3 line-clamp-3 text-sm text-muted">{challenge.overview}</p>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-muted"><span>Milestones</span><span>{challengeTasksDone}/{challenge.tasks.length}</span></div>
            <ProgressBar value={(challengeTasksDone / challenge.tasks.length) * 100} />
          </div>
          <ul className="mt-3 space-y-1 text-xs text-muted">
            {challenge.deliverables.map((d) => <li key={d} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-accent2" />{d}</li>)}
          </ul>
          <Link href="/challenges" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent2 hover:underline">Open challenge <ArrowRight size={14} /></Link>
        </Card>

        {/* Learning progress */}
        <Card title="Learning Progress" subtitle="Completed sessions per programme week" icon={<Flame size={18} />} className="xl:col-span-2">
          <div className="grid gap-6 md:grid-cols-5">
            <div className="md:col-span-3"><WeeklyCompletionChart weeks={progress.weeks} /></div>
            <div className="space-y-3 md:col-span-2">
              {[
                { label: "Mathematics (latest score)", value: progress.math.latest?.score ?? progress.math.baseline, color: "#a78bfa" },
                { label: "Robotics", value: progress.robotics.percent, color: "#22d3ee" },
                { label: "HTML / CSS", value: progress.web.percent, color: "#38bdf8" },
                { label: "Cybersecurity", value: progress.cyber.percent, color: "#34d399" },
                { label: "Projects", value: progress.projects.percent, color: "#e879f9" },
              ].map((p) => (
                <div key={p.label}>
                  <div className="mb-1 flex justify-between text-xs"><span className="text-muted">{p.label}</span><span className="font-semibold text-ink">{p.value}%</span></div>
                  <ProgressBar value={p.value} color={p.color} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Upcoming */}
      <Card title="Upcoming Activities" subtitle="Lessons, assessments and project deadlines over the next 7 days" icon={<CalendarDays size={18} />}>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {upcoming.length === 0 ? (
              <EmptyState compact title="No upcoming sessions in the next 7 days" description="Adjust your programme dates in Settings if this looks wrong." />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {upcoming.map((s) => <SessionCard key={s.key} s={s} compact showDate onOpen={setOpen} />)}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Deadlines & assessments</p>
            {deadlines.length === 0 && <p className="text-xs text-muted">No open deadlines ahead.</p>}
            {deadlines.map((d) => (
              <div key={d.week} className="rounded-xl border border-line bg-surface2 p-3">
                <p className="text-xs text-fuchsia-300">Week {d.week} project deadline</p>
                <p className="text-sm font-semibold text-ink">{d.title}</p>
                <p className="text-xs text-muted">{relativeDay(d.date, now.date)} · {formatDate(d.date)}</p>
              </div>
            ))}
            {upcoming.filter((u) => u.title.toLowerCase().includes("assessment")).slice(0, 1).map((u) => (
              <div key={u.key} className="rounded-xl border border-line bg-surface2 p-3">
                <p className="text-xs text-violet-300">Mathematics assessment</p>
                <p className="text-sm font-semibold text-ink">{u.title}</p>
                <p className="text-xs text-muted">{relativeDay(u.date, now.date)} · {formatTime(u.start)}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <SessionModal session={open} onClose={() => setOpen(null)} now={now} />
    </div>
  );
}
