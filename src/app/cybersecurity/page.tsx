"use client";

import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Fingerprint, KeyRound, ListTodo, Mail, NotebookPen, RotateCcw, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { CYBER_TRACK } from "@/lib/data/curriculum";
import { CYBER_CHECKLIST, PHISHING_EXERCISES, THREAT_LIBRARY } from "@/lib/data/content";
import { cyberProgress, trackProgress } from "@/lib/progress";
import { clampWeek, currentWeek } from "@/lib/schedule";
import { NoteEditor, TrackPanel } from "@/components/TrackPanel";
import { Badge, Button, Callout, Card, Checkbox, cn, Input, PageHeader, ProgressBar, Ring, StatCard, Tabs } from "@/components/ui";

type Tab = "modules" | "threats" | "phishing" | "passwords" | "checklist" | "notes";

export default function CyberPage() {
  const state = useAppState();
  const now = useNow();
  const [tab, setTab] = useState<Tab>("modules");
  const week = clampWeek(currentWeek(state, now));
  const overall = cyberProgress(state);
  const lessons = trackProgress(state, CYBER_TRACK);
  const checks = CYBER_CHECKLIST.filter((c) => state.cyber.checklist[c.id]).length;
  const answered = Object.keys(state.cyber.phishing).length;
  const correct = Object.values(state.cyber.phishing).filter((a) => a.correct).length;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Defensive security" title="Cybersecurity Centre" subtitle="Awareness, threat detection and prevention. Every exercise here is harmless, fictional and focused on protecting people." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <Ring value={overall.percent} color="#34d399" size={64} />
          <div><p className="text-xs uppercase tracking-wider text-muted">Overall</p><p className="text-lg font-bold text-ink">{overall.percent}%</p><p className="text-xs text-muted">lessons + checklist</p></div>
        </div>
        <StatCard label="Modules" value={`${lessons.done}/${lessons.total}`} sub="lessons completed" icon={<BookOpen size={18} />} accent="#34d399" progress={lessons.percent} />
        <StatCard label="Phishing drills" value={answered ? `${correct}/${answered}` : "—"} sub={answered ? "answered correctly" : "not attempted yet"} icon={<Mail size={18} />} accent="#f59e0b" progress={answered ? (correct / answered) * 100 : 0} />
        <StatCard label="Personal checklist" value={`${checks}/${CYBER_CHECKLIST.length}`} sub="protections in place" icon={<ListTodo size={18} />} accent="#22d3ee" progress={(checks / CYBER_CHECKLIST.length) * 100} />
      </div>

      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { id: "modules", label: "Learning Modules", icon: <BookOpen size={15} /> },
        { id: "threats", label: "Threat Library", icon: <ShieldAlert size={15} /> },
        { id: "phishing", label: "Phishing Drills", icon: <Mail size={15} /> },
        { id: "passwords", label: "Password Lessons", icon: <KeyRound size={15} /> },
        { id: "checklist", label: "My Checklist", icon: <ListTodo size={15} /> },
        { id: "notes", label: "Weekly Notes", icon: <NotebookPen size={15} /> },
      ]} />

      {tab === "modules" && <TrackPanel track={CYBER_TRACK} currentWeek={week} accent="#34d399" />}
      {tab === "threats" && <Threats />}
      {tab === "phishing" && <Phishing />}
      {tab === "passwords" && <Passwords />}
      {tab === "checklist" && <PersonalChecklist />}
      {tab === "notes" && <WeeklyNotes currentWeek={week} />}
    </div>
  );
}

function Threats() {
  return (
    <div className="grid gap-4 animate-rise md:grid-cols-2">
      {THREAT_LIBRARY.map((t) => (
        <Card key={t.id} title={t.name} icon={<ShieldAlert size={18} />}>
          <p className="text-sm text-muted">{t.summary}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">Warning signs</p><ul className="mt-1 space-y-1 text-xs text-ink">{t.signs.map((s) => <li key={s} className="flex gap-1.5"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />{s}</li>)}</ul></div>
            <div><p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">How to defend</p><ul className="mt-1 space-y-1 text-xs text-ink">{t.defence.map((s) => <li key={s} className="flex gap-1.5"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />{s}</li>)}</ul></div>
          </div>
        </Card>
      ))}
      <Callout tone="warning">This centre is strictly defensive. Phishing kits such as Zphisher are discussed only so you can recognise cloned login pages and understand the harm and legal risk of using them. No attack tools, deployments or credential-harvesting steps are included here.</Callout>
    </div>
  );
}

function Phishing() {
  const state = useAppState();
  const answers = state.cyber.phishing;
  const answered = Object.keys(answers).length;
  const correct = Object.values(answers).filter((a) => a.correct).length;
  return (
    <div className="space-y-4 animate-rise">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div>
          <p className="text-sm font-semibold text-ink">Score: {correct}/{answered} correct · {PHISHING_EXERCISES.length - answered} remaining</p>
          <p className="text-xs text-muted">All messages are fictional. Decide whether each is phishing or legitimate, then read the explanation.</p>
        </div>
        {answered > 0 && <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => { actions.resetPhishing(); toast("Exercises reset", "info"); }}>Reset drills</Button>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {PHISHING_EXERCISES.map((ex, i) => {
          const a = answers[ex.id];
          return (
            <div key={ex.id} className={cn("card rounded-2xl border p-4", a ? (a.correct ? "border-emerald-400/40 bg-emerald-500/5" : "border-rose-400/40 bg-rose-500/5") : "border-line bg-surface")}>
              <div className="flex items-center justify-between"><Badge tone="info">{ex.channel} · #{i + 1}</Badge>{a && (a.correct ? <Badge tone="success"><CheckCircle2 size={12} /> Correct</Badge> : <Badge tone="danger"><XCircle size={12} /> Incorrect</Badge>)}</div>
              <div className="mt-3 rounded-xl border border-line bg-base2/60 p-3 font-mono text-xs">
                <p className="text-muted">From: <span className="text-ink">{ex.from}</span></p>
                {ex.subject && <p className="text-muted">Subject: <span className="text-ink">{ex.subject}</span></p>}
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink">{ex.body}</p>
              </div>
              {!a ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="danger" size="sm" onClick={() => actions.answerPhishing(ex.id, "phishing", ex.answer === "phishing")}>Phishing</Button>
                  <Button variant="success" size="sm" onClick={() => actions.answerPhishing(ex.id, "legitimate", ex.answer === "legitimate")}>Legitimate</Button>
                </div>
              ) : (
                <div className="mt-3 rounded-xl bg-surface2 p-3 text-xs text-ink"><span className="font-semibold">Answer: {ex.answer === "phishing" ? "Phishing" : "Legitimate"}.</span> {ex.explanation}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function estimateStrength(pw: string) {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  const entropy = pw.length ? Math.log2(Math.pow(pool || 1, pw.length)) : 0;
  const common = ["password", "123456", "qwerty", "nairobi", "kenya", "admin", "letmein", "football"];
  const penalised = common.some((c) => pw.toLowerCase().includes(c)) || /(.)\1{2,}/.test(pw);
  const score = Math.max(0, Math.min(100, Math.round(entropy / 0.9) - (penalised ? 30 : 0)));
  const label = score < 30 ? "Very weak" : score < 50 ? "Weak" : score < 70 ? "Fair" : score < 85 ? "Strong" : "Excellent";
  const tips: string[] = [];
  if (pw.length < 12) tips.push("Use at least 12 characters — length matters most.");
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push("Mix upper- and lower-case letters.");
  if (!/\d/.test(pw)) tips.push("Add a number somewhere unexpected.");
  if (!/[^a-zA-Z0-9]/.test(pw)) tips.push("Include a symbol such as ! or #.");
  if (penalised) tips.push("Avoid common words, names and repeated characters.");
  if (pw.length >= 16 && !penalised) tips.push("Great — long passphrases like this are hard to crack.");
  return { score, label, tips };
}

const WORDS = ["mango", "river", "circuit", "lantern", "zebra", "orbit", "cactus", "signal", "harbour", "pixel", "thunder", "meadow", "falcon", "quartz", "velvet", "ember"];

function Passwords() {
  const [pw, setPw] = useState("");
  const [phrase, setPhrase] = useState<string[]>([]);
  const s = useMemo(() => estimateStrength(pw), [pw]);
  const generate = () => {
    const arr = new Uint32Array(4);
    crypto.getRandomValues(arr);
    setPhrase(Array.from(arr).map((n) => WORDS[n % WORDS.length]));
  };
  return (
    <div className="grid gap-6 animate-rise lg:grid-cols-2">
      <Card title="Password strength lab" subtitle="Everything runs locally — nothing you type is stored or sent anywhere. Do not type a real password; experiment with made-up ones." icon={<KeyRound size={18} />}>
        <Input value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Try: Sunset!Robot42-mango" autoComplete="off" />
        <div className="mt-3 flex items-center justify-between text-xs"><span className="text-muted">Estimated strength</span><span className="font-semibold text-ink">{pw ? s.label : "—"}</span></div>
        <ProgressBar value={pw ? s.score : 0} color={s.score < 50 ? "#fb7185" : s.score < 70 ? "#f59e0b" : "#34d399"} className="mt-1" />
        <ul className="mt-3 space-y-1 text-xs text-muted">{(pw ? s.tips : ["Type a test password to see feedback."]).map((t) => <li key={t}>• {t}</li>)}</ul>
      </Card>
      <Card title="Passphrase builder" subtitle="Four random words beat eight random characters — easier to remember, harder to guess." icon={<Fingerprint size={18} />}>
        <Button variant="secondary" onClick={generate} icon={<RotateCcw size={14} />}>Generate four words</Button>
        {phrase.length > 0 && (
          <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/5 p-4">
            <p className="font-mono text-lg font-bold tracking-wide text-ink">{phrase.join("-")}</p>
            <p className="mt-2 text-xs text-muted">Make it yours: capitalise one word, add a number and a symbol, e.g. <span className="font-mono text-ink">{phrase[0][0].toUpperCase() + phrase[0].slice(1)}-{phrase[1]}-{phrase[2]}-{phrase[3]}!7</span>. Never reuse it across sites.</p>
          </div>
        )}
        <div className="mt-5 space-y-2 text-sm text-ink">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Core lessons</p>
          <p>1. <span className="font-semibold">Length beats complexity.</span> Each extra character multiplies the attacker&apos;s work.</p>
          <p>2. <span className="font-semibold">Unique per account.</span> One leaked password should never open a second door.</p>
          <p>3. <span className="font-semibold">Multi-factor authentication.</span> A code from an app or SMS stops most stolen-password attacks.</p>
          <p>4. <span className="font-semibold">Use a password manager.</span> It remembers long passwords so you don&apos;t have to.</p>
          <p>5. <span className="font-semibold">Never share one-time codes.</span> Not with “support”, not with “cousins”, not with anyone.</p>
        </div>
      </Card>
    </div>
  );
}

function PersonalChecklist() {
  const state = useAppState();
  const done = CYBER_CHECKLIST.filter((c) => state.cyber.checklist[c.id]).length;
  return (
    <Card title="Personal cybersecurity checklist" subtitle="Tick each protection once it is genuinely in place." icon={<ShieldCheck size={18} />} className="animate-rise">
      <ProgressBar value={(done / CYBER_CHECKLIST.length) * 100} showValue className="mb-4" />
      <div className="grid gap-1 md:grid-cols-2">
        {CYBER_CHECKLIST.map((c) => <Checkbox key={c.id} checked={!!state.cyber.checklist[c.id]} onChange={() => actions.toggleCyberCheck(c.id)} label={c.label} sub={`Week ${c.week}`} />)}
      </div>
    </Card>
  );
}

function WeeklyNotes({ currentWeek }: { currentWeek: number }) {
  const state = useAppState();
  const [week, setWeek] = useState(currentWeek);
  const w = CYBER_TRACK.weeks[week - 1];
  return (
    <Card title="Weekly cybersecurity notes" subtitle="Summarise what you learned each week — these feed the Week 4 notes and Week 5 learning summary deliverables." icon={<NotebookPen size={18} />} className="animate-rise">
      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-surface2 p-1">
        {CYBER_TRACK.weeks.map((x) => <button key={x.week} onClick={() => setWeek(x.week)} className={cn("shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition", x.week === week ? "bg-base text-ink shadow ring-1 ring-accent/40" : "text-muted hover:text-ink")}>Week {x.week}{state.cyber.weeklyNotes[x.week]?.trim() ? " ●" : ""}</button>)}
      </div>
      <p className="mb-3 text-sm text-muted"><span className="font-semibold text-ink">Week {w.week}: {w.title}.</span> {w.description}</p>
      <NoteEditor key={week} value={state.cyber.weeklyNotes[week] ?? ""} onSave={(v) => actions.setCyberNote(week, v)} placeholder="Key threats learned, protections applied at home, questions for your teacher…" label={`Week ${week} notes`} />
    </Card>
  );
}
