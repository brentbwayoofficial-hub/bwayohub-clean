"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { fileToCompactDataUrl } from "@/lib/hooks";
import { lessonKey, trackProgress, trackWeekProgress } from "@/lib/progress";
import type { Track } from "@/lib/data/curriculum";
import { Badge, Button, Callout, Card, Checkbox, cn, ExternalLink, Modal, ProgressBar, Textarea } from "@/components/ui";

/** Debounced note editor persisted to the store. */
export function NoteEditor({ value, onSave, placeholder, label = "Notes" }: { value: string; onSave: (v: string) => void; placeholder?: string; label?: string }) {
  const [text, setText] = useState(value);
  const [saved, setSaved] = useState(true);
  const [lastValue, setLastValue] = useState(value);
  const timer = useRef<number | null>(null);
  // Adopt external changes (e.g. a restored backup). The debounce guarantees text === value after our own saves.
  if (value !== lastValue) {
    setLastValue(value);
    setText(value);
    setSaved(true);
  }
  const change = (v: string) => {
    setText(v);
    setSaved(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { onSave(v); setSaved(true); }, 600);
  };
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between"><span className="text-xs font-semibold text-muted">{label}</span><span className={cn("text-[10px]", saved ? "text-emerald-300" : "text-muted")}>{saved ? "Saved" : "Saving…"}</span></div>
      <Textarea value={text} onChange={(e) => change(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function TrackPanel({ track, currentWeek, accent = "var(--accent)" }: { track: Track; currentWeek: number; accent?: string }) {
  const state = useAppState();
  const [week, setWeek] = useState(currentWeek);
  const w = track.weeks.find((x) => x.week === week) ?? track.weeks[0];
  const overall = trackProgress(state, track);
  const wp = trackWeekProgress(state, track, w.week);
  const complete = wp.total > 0 && wp.done === wp.total;
  const noteKey = `${track.id}:${w.week}`;

  return (
    <Card className="animate-rise">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">{track.title}</h2>
          <p className="text-sm text-muted">{track.blurb}</p>
          <div className="mt-2 flex flex-wrap gap-3">{track.links.map((l) => <ExternalLink key={l.url} href={l.url}>{l.label}</ExternalLink>)}</div>
        </div>
        <div className="min-w-[180px]">
          <div className="mb-1 flex justify-between text-xs text-muted"><span>Track progress</span><span className="font-semibold text-ink">{overall.done}/{overall.total}</span></div>
          <ProgressBar value={overall.percent} color={accent} />
        </div>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-surface2 p-1">
        {track.weeks.map((x) => {
          const p = trackWeekProgress(state, track, x.week);
          const done = p.total > 0 && p.done === p.total;
          return (
            <button key={x.week} onClick={() => setWeek(x.week)} className={cn("flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition", x.week === week ? "bg-base text-ink shadow ring-1 ring-accent/40" : "text-muted hover:text-ink")}>
              {done && <CheckCircle2 size={12} className="text-emerald-300" />} Week {x.week}
              {x.week === currentWeek && <span className="h-1.5 w-1.5 rounded-full bg-accent2" />}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-ink">Week {w.week}: {w.title}</h3>
            {complete ? <Badge tone="success">Completed</Badge> : wp.done > 0 ? <Badge tone="warning">In progress · {wp.done}/{wp.total}</Badge> : <Badge>Not started</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">{w.description}</p>
          <div className="mt-3 rounded-xl border border-line bg-surface2/40 p-1">
            {w.lessons.map((l, i) => <Checkbox key={i} checked={!!state.lessons[lessonKey(track.id, w.week, i)]} onChange={() => actions.toggleLesson(lessonKey(track.id, w.week, i))} label={l} />)}
          </div>
          <div className="mt-2 flex gap-2">
            {!complete && <Button size="sm" variant="secondary" onClick={() => { w.lessons.forEach((_, i) => { if (!state.lessons[lessonKey(track.id, w.week, i)]) actions.toggleLesson(lessonKey(track.id, w.week, i)); }); toast(`Week ${w.week} marked complete`); }}>Mark all done</Button>}
            {wp.done > 0 && <Button size="sm" variant="ghost" onClick={() => { w.lessons.forEach((_, i) => { if (state.lessons[lessonKey(track.id, w.week, i)]) actions.toggleLesson(lessonKey(track.id, w.week, i)); }); }}>Reset week</Button>}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-2">
          {w.project && (
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Week project</p>
              <p className="mt-1 text-sm text-ink">{w.project}</p>
            </div>
          )}
          <NoteEditor value={state.trackNotes[noteKey] ?? ""} onSave={(v) => actions.setTrackNote(noteKey, v)} placeholder="Record what you built, what confused you and ideas for next time…" label={`Week ${w.week} notes`} />
        </div>
      </div>
    </Card>
  );
}

export function EvidenceGallery({ images, onAdd, onRemove, max = 4, label = "Screenshots & evidence" }: { images: string[]; onAdd: (dataUrl: string) => void; onRemove: (index: number) => void; max?: number; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const handle = async (files: FileList | null) => {
    if (!files || !files.length) return;
    if (images.length >= max) return setError(`Maximum ${max} images per project to keep local storage small.`);
    setBusy(true); setError("");
    try {
      const url = await fileToCompactDataUrl(files[0]);
      onAdd(url);
      toast("Screenshot added");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-muted">{label} ({images.length}/{max})</span>
        <Button size="sm" variant="secondary" icon={<Upload size={13} />} disabled={busy || images.length >= max} onClick={() => inputRef.current?.click()}>{busy ? "Processing…" : "Upload image"}</Button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handle(e.target.files)} />
      </div>
      {error && <div className="mb-2"><Callout tone="danger">{error}</Callout></div>}
      {images.length === 0 ? (
        <button type="button" onClick={() => inputRef.current?.click()} className="flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line py-6 text-xs text-muted transition hover:border-accent/50 hover:text-ink">
          <ImageIcon size={18} /> Drop a screenshot here or click to upload (images are compressed locally)
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {images.map((src, i) => (
            <div key={i} className="group relative overflow-hidden rounded-xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Evidence ${i + 1}`} className="h-24 w-full cursor-zoom-in object-cover" onClick={() => setPreview(src)} />
              <button onClick={() => onRemove(i)} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-lg bg-black/60 text-white opacity-0 transition group-hover:opacity-100" aria-label="Remove image"><Trash2 size={13} /></button>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Evidence preview" size="lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview && <img src={preview} alt="Evidence preview" className="w-full rounded-xl" />}
      </Modal>
    </div>
  );
}
