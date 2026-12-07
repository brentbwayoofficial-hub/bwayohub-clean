"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Flag, ListChecks, Package, RotateCcw, Target, Trophy } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { CHALLENGES } from "@/lib/data/content";
import { clampWeek, currentWeek, programmeWeeks } from "@/lib/schedule";
import { addDays, diffDays, formatDate } from "@/lib/time";
import type { ChallengeState } from "@/lib/types";
import { EvidenceGallery, NoteEditor } from "@/components/TrackPanel";
import { Badge, Button, Callout, Card, Checkbox, cn, PageHeader, ProgressBar, Ring } from "@/components/ui";

const EMPTY: ChallengeState = { tasks: {}, notes: "", difficulties: "", evidence: [], completed: false };

export default function ChallengesPage() {
  const state = useAppState();
  const now = useNow();
  const week = clampWeek(currentWeek(state, now));
  const [selected, setSelected] = useState(week);
  const spec = CHALLENGES[selected - 1];
  const cs = state.challenges[selected] ?? EMPTY;
  const weeks = programmeWeeks(state);
  const deadline = addDays(weeks[selected - 1].monday, 4);
  const daysLeft = diffDays(deadline, now.date);
  const tasksDone = spec.tasks.filter((t) => cs.tasks[t.id]).length;
  const milestonesDone = spec.tasks.filter((t) => t.milestone && cs.tasks[t.id]).length;
  const milestones = spec.tasks.filter((t) => t.milestone).length;
  const completedCount = CHALLENGES.filter((c) => state.challenges[c.week]?.completed).length;

  const toggleComplete = () => {
    if (cs.completed) { actions.updateChallenge(selected, { completed: false, completedAt: undefined }); toast("Challenge reopened", "info"); return; }
    actions.updateChallenge(selected, { completed: true, completedAt: new Date().toISOString() });
    toast(`${spec.code} — ${spec.title} completed! 🎉`);
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Project management" title="Weekly Challenges" subtitle="Five holiday projects that combine mathematics, robotics, web development and cybersecurity. Only you can mark a challenge complete." />

      <div className="grid gap-3 md:grid-cols-5">
        {CHALLENGES.map((c) => {
          const s = state.challenges[c.week];
          const d = addDays(weeks[c.week - 1].monday, 4);
          const done = c.tasks.filter((t) => s?.tasks[t.id]).length;
          const overdue = !s?.completed && d < now.date;
          return (
            <button key={c.week} onClick={() => setSelected(c.week)} className={cn("card rounded-2xl border p-4 text-left transition", c.week === selected ? "border-accent/60 bg-accent/10 shadow-glow" : "border-line bg-surface hover:border-accent/30")}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{c.code}</span>
                {s?.completed ? <CheckCircle2 size={16} className="text-emerald-300" /> : overdue ? <Flag size={14} className="text-rose-300" /> : c.week === week ? <span className="h-2 w-2 rounded-full bg-accent2" /> : null}
              </div>
              <p className="mt-1 text-sm font-semibold text-ink">{c.title}</p>
              <p className="text-[11px] text-muted">Due {formatDate(d)}</p>
              <ProgressBar value={(done / c.tasks.length) * 100} size="sm" className="mt-2" color={s?.completed ? "#34d399" : undefined} />
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-3">
        <Ring value={(completedCount / 5) * 100} size={48} stroke={5} color="#e879f9">{completedCount}/5</Ring>
        <p className="text-sm text-muted"><span className="font-semibold text-ink">{completedCount} of 5 challenges completed.</span> Project completion updates the dashboard and progress tracker instantly.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title={`${spec.code} — ${spec.title}`} icon={<Trophy size={18} />} actions={
            cs.completed ? <Badge tone="success">Completed</Badge> : daysLeft < 0 ? <Badge tone="danger">Overdue by {Math.abs(daysLeft)}d</Badge> : <Badge tone="info">{daysLeft === 0 ? "Due today" : `${daysLeft} days left`}</Badge>
          }>
            <p className="text-sm text-muted">{spec.overview}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><Target size={12} /> Learning objectives</p>
                <ul className="space-y-1.5 text-sm text-ink">{spec.objectives.map((o) => <li key={o} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />{o}</li>)}</ul>
              </div>
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><Package size={12} /> Deliverables</p>
                <ul className="space-y-1.5 text-sm text-ink">{spec.deliverables.map((o) => <li key={o} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent2" />{o}</li>)}</ul>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-surface2/60 px-3 py-2 text-xs text-muted">
              <span className="flex items-center gap-1.5"><CalendarClock size={13} /> Deadline: <span className="font-semibold text-ink">{formatDate(deadline, { weekday: true, long: true })}</span></span>
              <span>· Required resources: {spec.resources.join(", ")}</span>
            </div>
          </Card>

          <Card title="Tasks & milestones" subtitle={`${tasksDone}/${spec.tasks.length} tasks · ${milestonesDone}/${milestones} milestones`} icon={<ListChecks size={18} />}>
            <ProgressBar value={(tasksDone / spec.tasks.length) * 100} showValue className="mb-3" />
            <div className="rounded-xl border border-line bg-surface2/40 p-1">
              {spec.tasks.map((t) => <Checkbox key={t.id} checked={!!cs.tasks[t.id]} onChange={() => actions.toggleChallengeTask(selected, t.id)} label={<span className="flex items-center gap-2">{t.label}{t.milestone && <Badge tone="accent">Milestone</Badge>}</span>} />)}
            </div>
          </Card>

          <Card title="Evidence" subtitle="Upload screenshots of your dashboard, circuits, 3D models or notes." icon={<Package size={18} />}>
            <EvidenceGallery images={cs.evidence} onAdd={(url) => actions.updateChallenge(selected, { evidence: [...cs.evidence, url] })} onRemove={(i) => actions.updateChallenge(selected, { evidence: cs.evidence.filter((_, idx) => idx !== i) })} max={6} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Completion" icon={<CheckCircle2 size={18} />} glow>
            {!cs.completed && tasksDone < spec.tasks.length && <Callout tone="info">{spec.tasks.length - tasksDone} task{spec.tasks.length - tasksDone === 1 ? "" : "s"} still open. You can still mark the challenge complete if you have finished the deliverables.</Callout>}
            {cs.completed && <p className="text-sm text-emerald-300">Completed {cs.completedAt ? formatDate(cs.completedAt.slice(0, 10)) : ""}. Well done!</p>}
            <Button className="mt-4 w-full" variant={cs.completed ? "secondary" : "success"} icon={cs.completed ? <RotateCcw size={15} /> : <CheckCircle2 size={15} />} onClick={toggleComplete}>{cs.completed ? "Reopen challenge" : "Mark challenge complete"}</Button>
          </Card>
          <Card title="Project notes">
            <NoteEditor value={cs.notes} onSave={(v) => actions.updateChallenge(selected, { notes: v })} placeholder="Plans, decisions, links to files…" label="Notes" />
          </Card>
          <Card title="Difficulties encountered" subtitle="Feeds the weekly report in Progress Tracker.">
            <NoteEditor value={cs.difficulties} onSave={(v) => actions.updateChallenge(selected, { difficulties: v })} placeholder="What slowed you down? What would you ask a teacher?" label="Difficulties" />
          </Card>
        </div>
      </div>
    </div>
  );
}
