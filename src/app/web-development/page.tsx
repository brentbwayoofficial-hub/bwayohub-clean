"use client";

import { useState } from "react";
import { CheckCircle2, Code2, FileCode2, FolderGit2, Globe, Palette, RotateCcw } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { WEB_PROJECTS, WEB_TRACKS } from "@/lib/data/curriculum";
import { trackProgress, webProgress } from "@/lib/progress";
import { clampWeek, currentWeek, programmeWeeks } from "@/lib/schedule";
import { addDays, formatDate } from "@/lib/time";
import { EvidenceGallery, NoteEditor, TrackPanel } from "@/components/TrackPanel";
import { Badge, Button, Callout, Card, cn, ExternalLink, Field, Input, PageHeader, Ring, StatCard, Tabs } from "@/components/ui";

type Tab = "html" | "css" | "projects";

function validUrl(u: string): boolean {
  if (!u) return true;
  try { const x = new URL(u); return x.protocol === "http:" || x.protocol === "https:"; } catch { return false; }
}

export default function WebDevPage() {
  const state = useAppState();
  const now = useNow();
  const [tab, setTab] = useState<Tab>("html");
  const week = clampWeek(currentWeek(state, now));
  const overall = webProgress(state);
  const projectsDone = WEB_PROJECTS.filter((p) => state.webProjects[p.week]?.completed).length;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="HTML & CSS" title="Web Development Centre" subtitle="Learn to structure and style real web pages, then ship one project every week." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <Ring value={overall.percent} color="#38bdf8" size={64} />
          <div><p className="text-xs uppercase tracking-wider text-muted">Overall</p><p className="text-lg font-bold text-ink">{overall.percent}%</p><p className="text-xs text-muted">lessons + projects</p></div>
        </div>
        {WEB_TRACKS.map((t) => { const p = trackProgress(state, t); return <StatCard key={t.id} label={t.title} value={`${p.percent}%`} sub={`${p.done}/${p.total} lessons`} icon={t.id === "html" ? <FileCode2 size={18} /> : <Palette size={18} />} accent="#38bdf8" progress={p.percent} />; })}
        <StatCard label="Projects shipped" value={`${projectsDone}/5`} sub="marked complete by you" icon={<Globe size={18} />} accent="#e879f9" progress={(projectsDone / 5) * 100} />
      </div>

      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { id: "html", label: "HTML", icon: <FileCode2 size={15} /> },
        { id: "css", label: "CSS", icon: <Palette size={15} /> },
        { id: "projects", label: "Weekly Projects", icon: <Code2 size={15} />, count: projectsDone },
      ]} />

      {tab === "html" && <TrackPanel key="html" track={WEB_TRACKS[0]} currentWeek={week} accent="#38bdf8" />}
      {tab === "css" && <TrackPanel key="css" track={WEB_TRACKS[1]} currentWeek={week} accent="#38bdf8" />}
      {tab === "projects" && <Projects currentWeek={week} />}
    </div>
  );
}

function Projects({ currentWeek }: { currentWeek: number }) {
  const state = useAppState();
  const [selected, setSelected] = useState(currentWeek);
  const spec = WEB_PROJECTS[selected - 1];
  const sub = state.webProjects[selected] ?? { liveUrl: "", repoUrl: "", notes: "", screenshots: [], completed: false };
  const deadline = addDays(programmeWeeks(state)[selected - 1].monday, 4);
  const [liveUrl, setLiveUrl] = useState(sub.liveUrl);
  const [repoUrl, setRepoUrl] = useState(sub.repoUrl);
  const [errors, setErrors] = useState<{ live?: string; repo?: string }>({});

  const select = (w: number) => {
    setSelected(w);
    const s = state.webProjects[w];
    setLiveUrl(s?.liveUrl ?? "");
    setRepoUrl(s?.repoUrl ?? "");
    setErrors({});
  };

  const saveLinks = () => {
    const e: typeof errors = {};
    if (!validUrl(liveUrl)) e.live = "Enter a full URL starting with http:// or https://";
    if (!validUrl(repoUrl)) e.repo = "Enter a full GitHub URL, e.g. https://github.com/you/repo";
    setErrors(e);
    if (Object.keys(e).length) return;
    actions.updateWebProject(selected, { liveUrl: liveUrl.trim(), repoUrl: repoUrl.trim() });
    toast("Project links saved");
  };

  const toggleComplete = () => {
    if (sub.completed) { actions.updateWebProject(selected, { completed: false, completedAt: undefined }); toast("Project reopened", "info"); return; }
    actions.updateWebProject(selected, { completed: true, completedAt: new Date().toISOString() });
    toast(`Week ${selected} project marked complete`);
  };

  return (
    <div className="space-y-4 animate-rise">
      <div className="grid gap-2 sm:grid-cols-5">
        {WEB_PROJECTS.map((p) => {
          const s = state.webProjects[p.week];
          return (
            <button key={p.week} onClick={() => select(p.week)} className={cn("rounded-2xl border p-3 text-left transition", p.week === selected ? "border-accent/60 bg-accent/10" : "border-line bg-surface hover:border-accent/30")}>
              <div className="flex items-center justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-muted">Week {p.week}</span>{s?.completed && <CheckCircle2 size={14} className="text-emerald-300" />}</div>
              <p className="mt-1 text-sm font-semibold text-ink">{p.title}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title={`Week ${spec.week}: ${spec.title}`} subtitle={`Deadline ${formatDate(deadline, { weekday: true })}`} icon={<Code2 size={18} />} className="lg:col-span-2"
          actions={sub.completed ? <Badge tone="success">Completed</Badge> : <Badge tone="info">Open</Badge>}>
          <p className="text-sm text-muted">{spec.description}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Requirements</p>
          <ul className="mt-2 space-y-1.5">{spec.requirements.map((r) => <li key={r} className="flex gap-2 text-sm text-ink"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent2" />{r}</li>)}</ul>
          <div className="mt-5">
            <ExternalLink href="https://developer.mozilla.org/en-US/docs/Learn_web_development">MDN Learn web development</ExternalLink>
          </div>
        </Card>

        <Card title="Project submission" subtitle="Links, notes and screenshots are stored on this device." icon={<FolderGit2 size={18} />} className="lg:col-span-3">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project link (live page)" error={errors.live}><Input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://your-site.netlify.app" /></Field>
              <Field label="GitHub repository link" error={errors.repo}><Input value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/username/project" /></Field>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" onClick={saveLinks}>Save links</Button>
              {sub.liveUrl && validUrl(sub.liveUrl) && <ExternalLink href={sub.liveUrl}>Open live page</ExternalLink>}
              {sub.repoUrl && validUrl(sub.repoUrl) && <ExternalLink href={sub.repoUrl}>Open repository</ExternalLink>}
            </div>
            <NoteEditor value={sub.notes} onSave={(v) => actions.updateWebProject(selected, { notes: v })} placeholder="Describe what you built, which techniques you used and what you'd improve." label="Project notes" />
            <EvidenceGallery images={sub.screenshots} onAdd={(url) => actions.updateWebProject(selected, { screenshots: [...sub.screenshots, url] })} onRemove={(i) => actions.updateWebProject(selected, { screenshots: sub.screenshots.filter((_, idx) => idx !== i) })} />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface2/40 p-3">
              <p className="text-xs text-muted">{sub.completed ? `Completed ${sub.completedAt ? formatDate(sub.completedAt.slice(0, 10)) : ""}` : "Mark the project complete once the requirements are met."}</p>
              <Button variant={sub.completed ? "secondary" : "success"} icon={sub.completed ? <RotateCcw size={15} /> : <CheckCircle2 size={15} />} onClick={toggleComplete}>{sub.completed ? "Reopen project" : "Mark project complete"}</Button>
            </div>
          </div>
        </Card>
      </div>
      <Callout tone="info">Thursday&apos;s “HTML and CSS Project Development” session and Friday&apos;s “Weekly Project Completion and Review” are reserved for this project.</Callout>
    </div>
  );
}
