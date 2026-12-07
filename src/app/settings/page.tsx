"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CalendarRange, Cloud, CloudDownload, CloudUpload, Database, Download, Palette, Pencil, Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { actions, getState, toast, useAppState } from "@/lib/store";
import { downloadText } from "@/lib/hooks";
import { CATEGORY_META, EARLIEST_STUDY, LATEST_STUDY_END, PRIORITY_LABEL } from "@/lib/data/timetable";
import { dayName, formatDate, formatDateTime, formatRange, formatTime, isValidDate, mondayOf, timeToMinutes } from "@/lib/time";
import type { Category, Priority, SessionTemplate, ThemeId } from "@/lib/types";
import { RecoveryWindows } from "@/components/RecoveryWindows";
import { Badge, Button, Callout, Card, cn, EmptyState, Field, Input, Modal, PageHeader, Select, Toggle } from "@/components/ui";

const THEMES: { id: ThemeId; name: string; desc: string; swatch: string }[] = [
  { id: "nebula", name: "Nebula", desc: "Deep navy with electric purple & cyan", swatch: "linear-gradient(135deg,#8b5cf6,#22d3ee)" },
  { id: "cyber", name: "Cyber", desc: "Near-black with neon cyan & blue", swatch: "linear-gradient(135deg,#22d3ee,#3b82f6)" },
  { id: "aurora", name: "Aurora", desc: "Midnight blue with emerald glow", swatch: "linear-gradient(135deg,#3b82f6,#34d399)" },
  { id: "daylight", name: "Daylight", desc: "Light mode for bright rooms", swatch: "linear-gradient(135deg,#6d28d9,#0891b2)" },
];

export default function SettingsPage() {
  const state = useAppState();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Configuration" title="Settings & Data" subtitle="Everything is stored locally in this browser. No account, no phone number, no personal details required." />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProgrammeSettings />
        <Card title="Theme" subtitle="Pick the look that keeps you focused." icon={<Palette size={18} />}>
          <div className="grid grid-cols-2 gap-3">
            {THEMES.map((t) => (
              <button key={t.id} onClick={() => actions.updateSettings({ theme: t.id })} className={cn("rounded-2xl border p-3 text-left transition", state.settings.theme === t.id ? "border-accent/60 bg-accent/10 ring-1 ring-accent/40" : "border-line bg-surface2/40 hover:border-accent/30")}>
                <div className="h-8 w-full rounded-lg" style={{ background: t.swatch }} />
                <p className="mt-2 text-sm font-semibold text-ink">{t.name}</p>
                <p className="text-[11px] text-muted">{t.desc}</p>
              </button>
            ))}
          </div>
        </Card>
      </div>
      <TimetableEditor />
      <div className="grid gap-6 lg:grid-cols-2">
        <RecoveryWindows />
        <DataManagement />
      </div>
      <ServerBackups />
      <DangerZone />
    </div>
  );
}

function ProgrammeSettings() {
  const state = useAppState();
  const [start, setStart] = useState(state.settings.programmeStart);
  const [end, setEnd] = useState(state.settings.holidayEnd);
  const [error, setError] = useState("");
  const save = () => {
    if (!isValidDate(start) || !isValidDate(end)) return setError("Enter valid dates.");
    if (end <= start) return setError("Holiday end must be after the programme start.");
    actions.updateSettings({ programmeStart: start, holidayEnd: end });
    setError("");
    toast("Programme dates saved");
  };
  return (
    <Card title="Programme dates" subtitle="Default start: Monday 30 November 2026. Week 1 begins on the Monday of the start date." icon={<CalendarRange size={18} />}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Programme start date" hint={`Week 1 Monday: ${isValidDate(start) ? formatDate(mondayOf(start), { weekday: true }) : "—"}`}><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label="School holiday end date" hint="Sessions stop being generated after this date."><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
      </div>
      {error && <div className="mt-3"><Callout tone="danger">{error}</Callout></div>}
      <div className="mt-3 flex gap-2"><Button onClick={save}>Save dates</Button><Button variant="ghost" onClick={() => { setStart("2026-11-30"); setEnd("2027-01-03"); }}>Use defaults</Button></div>
    </Card>
  );
}

const emptyTemplate: Omit<SessionTemplate, "id"> = { day: 1, start: "10:00", end: "11:00", title: "", category: "mathematics", priority: 3, optional: false };

function TimetableEditor() {
  const state = useAppState();
  const [editing, setEditing] = useState<SessionTemplate | null>(null);
  const [creating, setCreating] = useState(false);
  const days = [1, 2, 3, 4, 5, 6, 7].filter((d) => d <= 5 || state.templates.some((t) => t.day === d));
  return (
    <Card title="Weekly timetable sessions" subtitle="Edit, add or remove the repeating sessions. Changes apply to every week." icon={<Pencil size={18} />} actions={<><Button size="sm" variant="ghost" icon={<RotateCcw size={13} />} onClick={() => { if (confirm("Restore the default five-day timetable? Your session edits will be lost (completion records are kept).")) { actions.resetTemplates(); toast("Default timetable restored"); } }}>Restore defaults</Button><Button size="sm" icon={<Plus size={14} />} onClick={() => setCreating(true)}>Add session</Button></>}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {days.map((d) => (
          <div key={d} className="rounded-2xl border border-line bg-surface2/30 p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{dayName(d)}</p>
            <div className="space-y-2">
              {state.templates.filter((t) => t.day === d).sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)).map((t) => (
                <button key={t.id} onClick={() => setEditing(t)} className="w-full rounded-xl border border-line bg-surface p-2.5 text-left transition hover:border-accent/40">
                  <p className={cn("text-[10px] font-semibold uppercase", CATEGORY_META[t.category].color)}>{CATEGORY_META[t.category].label} · P{t.priority}</p>
                  <p className="text-sm font-medium text-ink">{t.title}</p>
                  <p className="text-[11px] text-muted">{formatRange(t.start, t.end)}</p>
                </button>
              ))}
              {state.templates.filter((t) => t.day === d).length === 0 && <p className="py-3 text-center text-[11px] text-muted">No sessions</p>}
            </div>
          </div>
        ))}
      </div>
      <TemplateModal key={editing?.id ?? (creating ? "new" : "none")} open={!!editing || creating} template={editing ?? undefined} onClose={() => { setEditing(null); setCreating(false); }} />
    </Card>
  );
}

function TemplateModal({ open, onClose, template }: { open: boolean; onClose: () => void; template?: SessionTemplate }) {
  const state = useAppState();
  const [form, setForm] = useState<Omit<SessionTemplate, "id">>(template ? { day: template.day, start: template.start, end: template.end, title: template.title, category: template.category, priority: template.priority, optional: template.optional } : emptyTemplate);
  const [error, setError] = useState("");
  const submit = () => {
    if (!form.title.trim()) return setError("Title is required.");
    if (timeToMinutes(form.end) <= timeToMinutes(form.start)) return setError("End must be after start.");
    if (timeToMinutes(form.start) < timeToMinutes(EARLIEST_STUDY) || timeToMinutes(form.end) > timeToMinutes(LATEST_STUDY_END)) return setError(`Sessions must fall between ${formatTime(EARLIEST_STUDY)} and ${formatTime(LATEST_STUDY_END)}.`);
    const clash = state.templates.find((t) => t.id !== template?.id && t.day === form.day && timeToMinutes(t.start) < timeToMinutes(form.end) && timeToMinutes(form.start) < timeToMinutes(t.end));
    if (clash) return setError(`Overlaps with ${clash.title} (${formatRange(clash.start, clash.end)}).`);
    const payload = { ...form, title: form.title.trim() };
    if (template) { actions.updateTemplate(template.id, payload); toast("Session updated"); }
    else { actions.addTemplate(payload); toast("Session added to every week"); }
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={template ? "Edit timetable session" : "Add timetable session"} footer={<>
      {template && <Button variant="danger" size="sm" icon={<Trash2 size={13} />} onClick={() => { if (confirm(`Remove "${template.title}" from every week?`)) { actions.removeTemplate(template.id); toast("Session removed", "info"); onClose(); } }}>Remove</Button>}
      <Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={submit}>{template ? "Save" : "Add"}</Button>
    </>}>
      <div className="space-y-3">
        <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Mathematics — Revision" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Day"><Select value={form.day} onChange={(e) => setForm({ ...form, day: Number(e.target.value) })}>{[1, 2, 3, 4, 5, 6, 7].map((d) => <option key={d} value={d}>{dayName(d)}</option>)}</Select></Field>
          <Field label="Category"><Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>{Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select></Field>
          <Field label="Start"><Input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
          <Field label="End"><Input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
          <Field label="Recovery priority" hint="1 = protected (Maths), 4 = optional"><Select value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) as Priority })}>{[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p} — {PRIORITY_LABEL[p]}</option>)}</Select></Field>
          <div className="flex items-end rounded-xl border border-line bg-surface2/50 px-3 py-2"><Toggle checked={form.optional} onChange={(v) => setForm({ ...form, optional: v })} label="Optional" description="Can be carried forward" /></div>
        </div>
        {error && <Callout tone="danger">{error}</Callout>}
      </div>
    </Modal>
  );
}

function DataManagement() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState("");
  const exportData = () => {
    downloadText(`nextlevel-hub-backup-${new Date().toISOString().slice(0, 10)}.json`, actions.exportJSON());
    toast("Backup downloaded");
  };
  const importData = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    if (!confirm("Importing will replace all current data in this browser with the backup. Continue?")) { if (fileRef.current) fileRef.current.value = ""; return; }
    const result = actions.importJSON(text);
    if (result.ok) { setImportError(""); toast("Backup restored successfully"); } else setImportError(result.error);
    if (fileRef.current) fileRef.current.value = "";
  };
  return (
    <Card title="Backup & restore (JSON)" subtitle="Export your progress to a file and restore it on any device." icon={<Database size={18} />}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" icon={<Download size={15} />} onClick={exportData}>Export JSON backup</Button>
        <Button variant="secondary" icon={<Upload size={15} />} onClick={() => fileRef.current?.click()}>Import JSON backup</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importData(e.target.files?.[0])} />
      </div>
      {importError && <div className="mt-3"><Callout tone="danger">{importError}</Callout></div>}
      <p className="mt-3 text-[11px] text-muted">Includes timetable completion, scores, notes, projects, recovery plans, resources and settings. Screenshots are stored as compressed images inside the file.</p>
    </Card>
  );
}

interface BackupMeta { id: number; label: string; createdAt: string; size: number }

function ServerBackups() {
  const [list, setList] = useState<BackupMeta[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/backups", { cache: "no-store" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setList(json.backups);
      setError("");
    } catch (e) {
      setList([]);
      setError(e instanceof Error ? e.message : "Server backups unavailable");
    }
  }, []);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/backups", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => { if (cancelled) return; if (!json.ok) throw new Error(json.error); setList(json.backups); setError(""); })
      .catch((e) => { if (cancelled) return; setList([]); setError(e instanceof Error ? e.message : "Server backups unavailable"); });
    return () => { cancelled = true; };
  }, []);

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/backups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label, state: getState() }) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Snapshot saved to the server");
      setLabel("");
      await load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not save snapshot", "error");
    } finally { setBusy(false); }
  };
  const restore = async (id: number) => {
    if (!confirm("Restore this snapshot? It will replace the data currently in this browser.")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/backups/${id}`, { cache: "no-store" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      const result = actions.importJSON(JSON.stringify(json.backup.data));
      if (!result.ok) throw new Error(result.error);
      toast("Snapshot restored");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not restore snapshot", "error");
    } finally { setBusy(false); }
  };
  const remove = async (id: number) => {
    if (!confirm("Delete this server snapshot?")) return;
    const res = await fetch(`/api/backups/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.ok) { toast("Snapshot deleted", "info"); load(); } else toast(json.error ?? "Delete failed", "error");
  };

  return (
    <Card title="Server snapshots (optional)" subtitle="Save a copy of your local data to the app's database so you can restore it from another browser. No account needed." icon={<Cloud size={18} />}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Snapshot name (optional), e.g. End of week 2" />
        <Button icon={<CloudUpload size={15} />} disabled={busy} onClick={save}>Save snapshot</Button>
      </div>
      {error && <div className="mt-3"><Callout tone="warning">{error}</Callout></div>}
      <div className="mt-4">
        {list === null ? <p className="text-xs text-muted">Loading…</p> : list.length === 0 ? <EmptyState compact title="No server snapshots yet" description="Your data stays on this device until you save a snapshot." /> : (
          <div className="space-y-2">
            {list.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface2/40 px-3 py-2 text-sm">
                <div><p className="font-medium text-ink">{b.label}</p><p className="text-xs text-muted">{formatDateTime(b.createdAt)} · {(b.size / 1024).toFixed(0)} KB</p></div>
                <div className="flex gap-1">
                  <Button size="sm" variant="secondary" icon={<CloudDownload size={13} />} disabled={busy} onClick={() => restore(b.id)}>Restore</Button>
                  <Button size="sm" variant="ghost" icon={<Trash2 size={13} />} onClick={() => remove(b.id)}>Delete</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function DangerZone() {
  const [confirmText, setConfirmText] = useState("");
  const reset = () => {
    if (confirmText !== "RESET") return toast("Type RESET to confirm", "error");
    actions.resetAll();
    setConfirmText("");
    toast("Programme reset to defaults", "info");
  };
  return (
    <Card title="Reset programme" subtitle="Clears all progress, notes, scores and plans in this browser and restores the default timetable." icon={<AlertTriangle size={18} />} className="border-rose-400/30">
      <Callout tone="danger">This cannot be undone. Export a JSON backup first if you might need the data again.</Callout>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder='Type "RESET" to confirm' className="sm:max-w-xs" />
        <Button variant="danger" icon={<Trash2 size={15} />} onClick={reset}>Reset everything</Button>
      </div>
      <Badge className="mt-3">Storage used: {typeof window !== "undefined" ? `${((localStorage.getItem("nextlevel-hub-state")?.length ?? 0) / 1024).toFixed(0)} KB` : "—"}</Badge>
    </Card>
  );
}
