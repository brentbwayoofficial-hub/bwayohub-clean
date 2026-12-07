"use client";

import { useMemo, useState } from "react";
import { BookOpenCheck, Brain, ClipboardList, Gauge, ListChecks, Plus, Sigma, Target, Trash2, TrendingUp, X } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { MATH_PATH, MATH_TOPICS } from "@/lib/data/curriculum";
import { mathSummary, weakTopics } from "@/lib/progress";
import { clampWeek, currentWeek } from "@/lib/schedule";
import { formatDate, isValidDate } from "@/lib/time";
import type { TopicStatus } from "@/lib/types";
import { MathProgressChart } from "@/components/charts";
import { Badge, Button, Callout, Card, cn, EmptyState, Field, Input, PageHeader, ProgressBar, Select, StatCard, Tabs, Textarea } from "@/components/ui";

type Tab = "dashboard" | "path" | "practice" | "assessments" | "journal" | "weak";

const STATUS_LABEL: Record<TopicStatus, { label: string; tone: "neutral" | "info" | "danger" | "success" }> = {
  not_started: { label: "Not started", tone: "neutral" },
  learning: { label: "Learning", tone: "info" },
  difficult: { label: "Difficult", tone: "danger" },
  confident: { label: "Confident", tone: "success" },
};

export default function MathematicsPage() {
  const state = useAppState();
  const now = useNow();
  const [tab, setTab] = useState<Tab>("dashboard");
  const summary = useMemo(() => mathSummary(state), [state]);
  const weak = useMemo(() => weakTopics(state), [state]);
  const week = clampWeek(currentWeek(state, now));

  const confident = Object.values(state.math.topicStatus).filter((s) => s === "confident").length;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Improvement environment" title="Mathematics Lab" subtitle="From a 30% baseline to Grade 11 readiness. Every number here comes from scores and notes you record yourself — nothing is invented." />

      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { id: "dashboard", label: "Dashboard", icon: <Gauge size={15} /> },
        { id: "path", label: "Learning Path", icon: <ListChecks size={15} /> },
        { id: "practice", label: "Practice", icon: <Brain size={15} />, count: state.math.practice.length },
        { id: "assessments", label: "Assessments", icon: <ClipboardList size={15} />, count: state.math.assessments.length },
        { id: "journal", label: "Mistake Journal", icon: <BookOpenCheck size={15} />, count: state.math.mistakes.length },
        { id: "weak", label: "Weak Topics", icon: <Target size={15} />, count: weak.length },
      ]} />

      {tab === "dashboard" && (
        <div className="space-y-6 animate-rise">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="Starting score" value={`${summary.baseline}%`} sub="Initial assessment baseline" icon={<Sigma size={18} />} accent="#a78bfa" />
            <StatCard label="Latest score" value={summary.latest ? `${summary.latest.score}%` : "—"} sub={summary.latest ? `Week ${summary.latest.week} · ${formatDate(summary.latest.date)}` : "No assessment recorded yet"} icon={<TrendingUp size={18} />} accent="#22d3ee" />
            <StatCard label="Improvement" value={summary.improvement === undefined ? "—" : `${summary.improvement >= 0 ? "+" : ""}${summary.improvement} pts`} sub={summary.best !== undefined ? `Best: ${summary.best}% · Avg: ${summary.average}%` : "Record a score to measure change"} icon={<Target size={18} />} accent="#34d399" />
            <StatCard label="Confident topics" value={`${confident}/${MATH_TOPICS.length}`} sub={`${weak.length} marked difficult`} icon={<ListChecks size={18} />} accent="#f59e0b" progress={(confident / MATH_TOPICS.length) * 100} />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Improvement chart" subtitle="Recorded weekly assessment scores against the 30% baseline" icon={<TrendingUp size={18} />} className="lg:col-span-2">
              <MathProgressChart series={summary.series} baseline={summary.baseline} height={280} />
            </Card>
            <Card title={`This week: ${MATH_PATH[week - 1].title}`} subtitle={`Week ${week} focus`} icon={<Sigma size={18} />}>
              <p className="text-sm text-muted">{MATH_PATH[week - 1].focus}</p>
              <ul className="mt-3 space-y-2">
                {MATH_PATH[week - 1].topics.map((t) => {
                  const st = state.math.topicStatus[t] ?? "not_started";
                  return <li key={t} className="flex items-center justify-between rounded-xl bg-surface2 px-3 py-2 text-sm"><span className="text-ink">{t}</span><Badge tone={STATUS_LABEL[st].tone}>{STATUS_LABEL[st].label}</Badge></li>;
                })}
              </ul>
              <Button size="sm" variant="secondary" className="mt-4 w-full" onClick={() => setTab("path")}>Update topic status</Button>
            </Card>
          </div>
        </div>
      )}

      {tab === "path" && <LearningPath />}
      {tab === "practice" && <Practice />}
      {tab === "assessments" && <Assessments defaultWeek={week} />}
      {tab === "journal" && <Journal />}
      {tab === "weak" && <WeakTopics onGoPath={() => setTab("path")} />}
    </div>
  );
}

function LearningPath() {
  const state = useAppState();
  return (
    <div className="grid gap-4 animate-rise lg:grid-cols-2">
      <Callout tone="info">Mark each topic honestly. “Difficult” topics are collected in Weak Topics and recommended for Thursday’s Weak Topics session. Only you decide when a topic is “Confident”.</Callout>
      <div className="hidden lg:block" />
      {MATH_PATH.map((w) => {
        const done = w.topics.filter((t) => state.math.topicStatus[t] === "confident").length;
        return (
          <Card key={w.week} title={`Week ${w.week} · ${w.title}`} subtitle={w.focus} icon={<span className="text-sm font-black">{w.week}</span>}>
            <ProgressBar value={(done / w.topics.length) * 100} showValue className="mb-3" />
            <div className="space-y-2">
              {w.topics.map((t) => {
                const st = state.math.topicStatus[t] ?? "not_started";
                return (
                  <div key={t} className="flex items-center justify-between gap-3 rounded-xl bg-surface2 px-3 py-2">
                    <span className={cn("text-sm", st === "confident" ? "text-emerald-300" : st === "difficult" ? "text-rose-300" : "text-ink")}>{t}</span>
                    <Select value={st} onChange={(e) => actions.setTopicStatus(t, e.target.value as TopicStatus)} className="w-36 py-1 text-xs">
                      {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </Select>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Practice() {
  const state = useAppState();
  const now = useNow();
  const [form, setForm] = useState({ topic: MATH_TOPICS[0], question: "", answer: "", correct: "unsure" as "yes" | "no" | "unsure", notes: "" });
  const [error, setError] = useState("");
  const submit = () => {
    if (!form.question.trim()) return setError("Enter the practice question.");
    if (!form.answer.trim()) return setError("Record the answer you gave.");
    actions.addPractice({ date: now.date, topic: form.topic, question: form.question.trim(), answer: form.answer.trim(), correct: form.correct === "unsure" ? null : form.correct === "yes", notes: form.notes.trim() || undefined });
    setForm({ ...form, question: "", answer: "", notes: "", correct: "unsure" });
    setError("");
    toast("Practice question recorded");
  };
  const byTopic = useMemo(() => {
    const m = new Map<string, { total: number; correct: number }>();
    for (const p of state.math.practice) {
      const e = m.get(p.topic) ?? { total: 0, correct: 0 };
      if (p.correct !== null) { e.total++; if (p.correct) e.correct++; }
      m.set(p.topic, e);
    }
    return [...m.entries()].filter(([, v]) => v.total > 0);
  }, [state.math.practice]);

  return (
    <div className="grid gap-6 animate-rise lg:grid-cols-3">
      <Card title="Record a practice question" icon={<Plus size={18} />} className="lg:col-span-1">
        <div className="space-y-3">
          <Field label="Topic"><Select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>{MATH_TOPICS.map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Question"><Textarea value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="e.g. Simplify 3/4 ÷ 2/5" /></Field>
          <Field label="Your answer"><Input value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} placeholder="e.g. 15/8" /></Field>
          <Field label="Was it correct?">
            <Select value={form.correct} onChange={(e) => setForm({ ...form, correct: e.target.value as "yes" | "no" | "unsure" })}>
              <option value="yes">Yes — correct</option><option value="no">No — incorrect</option><option value="unsure">Not checked yet</option>
            </Select>
          </Field>
          <Field label="Notes (optional)"><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Method used, where you got stuck…" /></Field>
          {error && <Callout tone="danger">{error}</Callout>}
          <Button className="w-full" onClick={submit} icon={<Plus size={15} />}>Save question</Button>
        </div>
      </Card>
      <div className="space-y-6 lg:col-span-2">
        {byTopic.length > 0 && (
          <Card title="Accuracy by topic" subtitle="Based on questions you have checked">
            <div className="grid gap-3 sm:grid-cols-2">
              {byTopic.map(([t, v]) => <div key={t}><div className="mb-1 flex justify-between text-xs"><span className="text-ink">{t}</span><span className="text-muted">{v.correct}/{v.total}</span></div><ProgressBar value={(v.correct / v.total) * 100} color={v.correct / v.total >= 0.7 ? "#34d399" : v.correct / v.total >= 0.4 ? "#f59e0b" : "#fb7185"} size="sm" /></div>)}
            </div>
          </Card>
        )}
        <Card title="Practice log" subtitle={`${state.math.practice.length} questions recorded`}>
          {state.math.practice.length === 0 ? <EmptyState compact icon={<Brain size={20} />} title="No practice questions yet" description="Record questions from Tuesday's practice session, then mark whether they were correct." /> : (
            <div className="space-y-2">
              {state.math.practice.map((p) => (
                <div key={p.id} className="rounded-xl border border-line bg-surface2/50 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><Badge tone="accent">{p.topic}</Badge><span className="text-[11px] text-muted">{formatDate(p.date)}</span></div>
                      <p className="mt-1 text-sm text-ink">{p.question}</p>
                      <p className="text-xs text-muted">Answer: <span className="text-ink">{p.answer}</span>{p.notes && <> · {p.notes}</>}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => actions.updatePractice(p.id, { correct: true })} className={cn("rounded-lg px-2 py-1 text-xs font-semibold ring-1", p.correct === true ? "bg-emerald-500/20 text-emerald-300 ring-emerald-400/40" : "text-muted ring-line hover:text-emerald-300")}>Correct</button>
                      <button onClick={() => actions.updatePractice(p.id, { correct: false })} className={cn("rounded-lg px-2 py-1 text-xs font-semibold ring-1", p.correct === false ? "bg-rose-500/20 text-rose-300 ring-rose-400/40" : "text-muted ring-line hover:text-rose-300")}>Wrong</button>
                      <button onClick={() => actions.removePractice(p.id)} className="ml-1 text-muted hover:text-rose-300" aria-label="Delete"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Assessments({ defaultWeek }: { defaultWeek: number }) {
  const state = useAppState();
  const now = useNow();
  const summary = useMemo(() => mathSummary(state), [state]);
  const [form, setForm] = useState({ week: String(defaultWeek), date: now.date, score: "", topic: MATH_PATH[defaultWeek - 1].title, notes: "" });
  const [error, setError] = useState("");
  const submit = () => {
    const score = Number(form.score);
    if (form.score === "" || isNaN(score) || score < 0 || score > 100) return setError("Score must be a number between 0 and 100.");
    if (!isValidDate(form.date)) return setError("Enter a valid date.");
    if (form.date > now.date) return setError("You cannot record a score for a future date.");
    actions.addAssessment({ week: Number(form.week), date: form.date, score: Math.round(score), topic: form.topic, notes: form.notes.trim() || undefined });
    setForm({ ...form, score: "", notes: "" });
    setError("");
    toast("Assessment score recorded — charts updated");
  };
  return (
    <div className="grid gap-6 animate-rise lg:grid-cols-3">
      <Card title="Enter weekly assessment score" subtitle="Friday 8:00 AM assessment results" icon={<ClipboardList size={18} />}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Programme week"><Select value={form.week} onChange={(e) => setForm({ ...form, week: e.target.value, topic: MATH_PATH[Number(e.target.value) - 1].title })}>{MATH_PATH.map((w) => <option key={w.week} value={w.week}>Week {w.week}</option>)}</Select></Field>
            <Field label="Date"><Input type="date" value={form.date} max={now.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          </div>
          <Field label="Score (%)"><Input type="number" min={0} max={100} value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="e.g. 42" /></Field>
          <Field label="Topic focus"><Input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} /></Field>
          <Field label="Notes (optional)"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="What went well, what to revise…" /></Field>
          {error && <Callout tone="danger">{error}</Callout>}
          <Button className="w-full" onClick={submit} icon={<Plus size={15} />}>Record score</Button>
        </div>
      </Card>
      <div className="space-y-6 lg:col-span-2">
        <Card title="Progress chart" subtitle="Actual recorded results over time"><MathProgressChart series={summary.series} baseline={summary.baseline} /></Card>
        <Card title="Assessment history">
          {state.math.assessments.length === 0 ? <EmptyState compact title="No assessments recorded" description="Scores you enter appear here and on every chart in the app." /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wider text-muted"><th className="pb-2">Week</th><th className="pb-2">Date</th><th className="pb-2">Topic</th><th className="pb-2">Score</th><th className="pb-2">Change</th><th className="pb-2"></th></tr></thead>
                <tbody>
                  {state.math.assessments.map((a, i, arr) => {
                    const prev = i === 0 ? state.math.baseline : arr[i - 1].score;
                    const delta = a.score - prev;
                    return (
                      <tr key={a.id} className="border-t border-line">
                        <td className="py-2 font-semibold text-ink">W{a.week}</td>
                        <td className="py-2 text-muted">{formatDate(a.date)}</td>
                        <td className="py-2 text-ink">{a.topic}{a.notes && <span className="block text-xs text-muted">{a.notes}</span>}</td>
                        <td className="py-2 font-bold text-ink">{a.score}%</td>
                        <td className={cn("py-2 text-xs font-semibold", delta > 0 ? "text-emerald-300" : delta < 0 ? "text-rose-300" : "text-muted")}>{delta > 0 ? "+" : ""}{delta}</td>
                        <td className="py-2 text-right"><button onClick={() => actions.removeAssessment(a.id)} className="text-muted hover:text-rose-300" aria-label="Delete"><Trash2 size={14} /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Journal() {
  const state = useAppState();
  const now = useNow();
  const [form, setForm] = useState({ topic: MATH_TOPICS[0], mistake: "", correctMethod: "", notes: "" });
  const [error, setError] = useState("");
  const submit = () => {
    if (!form.mistake.trim()) return setError("Describe the mistake you made.");
    if (!form.correctMethod.trim()) return setError("Write the correct method so future-you can revise it.");
    actions.addMistake({ date: now.date, topic: form.topic, mistake: form.mistake.trim(), correctMethod: form.correctMethod.trim(), notes: form.notes.trim() });
    setForm({ ...form, mistake: "", correctMethod: "", notes: "" });
    setError("");
    toast("Mistake journal entry saved");
  };
  return (
    <div className="grid gap-6 animate-rise lg:grid-cols-3">
      <Card title="New journal entry" icon={<BookOpenCheck size={18} />}>
        <div className="space-y-3">
          <Field label="Question or topic"><Select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>{MATH_TOPICS.map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Mistake made"><Textarea value={form.mistake} onChange={(e) => setForm({ ...form, mistake: e.target.value })} placeholder="e.g. Added denominators when adding fractions" /></Field>
          <Field label="Correct method"><Textarea value={form.correctMethod} onChange={(e) => setForm({ ...form, correctMethod: e.target.value })} placeholder="e.g. Find a common denominator first, then add numerators only" /></Field>
          <Field label="Notes for future revision"><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Re-do exercise 3 on Thursday" /></Field>
          {error && <Callout tone="danger">{error}</Callout>}
          <Button className="w-full" onClick={submit} icon={<Plus size={15} />}>Save entry</Button>
        </div>
      </Card>
      <Card title="Mistake journal" subtitle={`${state.math.mistakes.length} entries · revisit before each assessment`} className="lg:col-span-2">
        {state.math.mistakes.length === 0 ? <EmptyState compact icon={<BookOpenCheck size={20} />} title="Your journal is empty" description="Every mistake you record becomes a revision card for Thursday's Weak Topics session." /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {state.math.mistakes.map((m) => (
              <div key={m.id} className="rounded-2xl border border-line bg-surface2/50 p-4">
                <div className="flex items-start justify-between gap-2"><Badge tone="accent">{m.topic}</Badge><button onClick={() => actions.removeMistake(m.id)} className="text-muted hover:text-rose-300" aria-label="Delete"><X size={14} /></button></div>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-rose-300">Mistake</p><p className="text-sm text-ink">{m.mistake}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">Correct method</p><p className="text-sm text-ink">{m.correctMethod}</p>
                {m.notes && <><p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">Revision note</p><p className="text-sm text-muted">{m.notes}</p></>}
                <p className="mt-2 text-[11px] text-muted">{formatDate(m.date)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function WeakTopics({ onGoPath }: { onGoPath: () => void }) {
  const state = useAppState();
  const weak = weakTopics(state);
  const lowAccuracy = useMemo(() => {
    const m = new Map<string, { total: number; wrong: number }>();
    for (const p of state.math.practice) {
      if (p.correct === null) continue;
      const e = m.get(p.topic) ?? { total: 0, wrong: 0 };
      e.total++; if (!p.correct) e.wrong++;
      m.set(p.topic, e);
    }
    return [...m.entries()].filter(([t, v]) => v.total >= 2 && v.wrong / v.total >= 0.5 && !weak.includes(t)).map(([t, v]) => ({ topic: t, ...v }));
  }, [state.math.practice, weak]);
  const journalCounts = useMemo(() => {
    const m: Record<string, number> = {};
    state.math.mistakes.forEach((x) => { m[x.topic] = (m[x.topic] ?? 0) + 1; });
    return m;
  }, [state.math.mistakes]);
  const weekFor = (topic: string) => MATH_PATH.find((w) => w.topics.includes(topic))?.week;

  return (
    <div className="space-y-6 animate-rise">
      {weak.length === 0 && lowAccuracy.length === 0 ? (
        <EmptyState icon={<Target size={20} />} title="No weak topics identified yet" description="Mark topics as 'Difficult' in the Learning Path, or record practice questions — topics with low accuracy are flagged automatically." action={<Button size="sm" variant="secondary" onClick={onGoPath}>Open Learning Path</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {weak.map((t) => (
            <Card key={t} title={t} subtitle={`Week ${weekFor(t)} topic · marked difficult by you`} icon={<Target size={18} />}>
              <ul className="space-y-1.5 text-sm text-muted">
                <li>• Revise this topic in Thursday’s <span className="text-ink">Mathematics — Weak Topics</span> session.</li>
                <li>• Re-read your {journalCounts[t] ?? 0} journal {journalCounts[t] === 1 ? "entry" : "entries"} on this topic{(journalCounts[t] ?? 0) === 0 && " — add one after your next attempt"}.</li>
                <li>• Record at least 3 practice questions and mark them correct/incorrect to measure recovery.</li>
                <li>• Ask your teacher for a resource and save it in the Resource Library.</li>
              </ul>
              <Button size="sm" variant="success" className="mt-4" onClick={() => { actions.setTopicStatus(t, "learning"); toast(`${t} moved to Learning`); }}>I’m improving — move to Learning</Button>
            </Card>
          ))}
          {lowAccuracy.map((x) => (
            <Card key={x.topic} title={x.topic} subtitle={`Flagged from practice: ${x.wrong}/${x.total} incorrect`} icon={<Brain size={18} />}>
              <p className="text-sm text-muted">Your practice accuracy on this topic is below 50%. Consider marking it difficult so it gets priority in revision.</p>
              <Button size="sm" variant="danger" className="mt-4" onClick={() => actions.setTopicStatus(x.topic, "difficult")}>Mark as difficult</Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
