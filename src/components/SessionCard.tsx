"use client";

import { useState } from "react";
import { ArrowRightLeft, CheckCircle2, Clock, Pencil, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { slotConflicts, STATUS_META, type SessionInstance } from "@/lib/schedule";
import { CATEGORY_META, EARLIEST_STUDY, LATEST_STUDY_END, PRIORITY_LABEL } from "@/lib/data/timetable";
import { formatDate, formatRange, formatTime, isValidDate, minutesToTime, timeToMinutes, type NairobiNow } from "@/lib/time";
import type { Category, Priority } from "@/lib/types";
import { Badge, Button, Callout, cn, Field, Input, Modal, Select, Textarea } from "@/components/ui";

export function SessionCard({ s, onOpen, compact, showDate }: { s: SessionInstance; onOpen?: (s: SessionInstance) => void; compact?: boolean; showDate?: boolean }) {
  const cat = CATEGORY_META[s.category];
  const st = STATUS_META[s.status];
  return (
    <button
      type="button"
      onClick={() => onOpen?.(s)}
      className={cn(
        "card group w-full rounded-2xl border border-line bg-surface text-left shadow-card transition hover:-translate-y-0.5 hover:border-accent/40",
        compact ? "p-3" : "p-4",
        (s.status === "rescheduled" || s.status === "postponed") && "opacity-60",
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("mt-1 h-10 w-1.5 shrink-0 rounded-full", s.status === "completed" ? "bg-emerald-400" : s.status === "missed" ? "bg-rose-400" : "bg-gradient-to-b from-accent to-accent2")} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("text-[11px] font-semibold uppercase tracking-wider", cat.color)}>{cat.label}</span>
            {s.source === "extra" && <Badge tone="accent">Recovered</Badge>}
            {s.optional && <Badge>Optional</Badge>}
          </div>
          <p className={cn("mt-0.5 truncate font-semibold text-ink", compact ? "text-sm" : "text-[15px]")}>{s.title}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <Clock size={12} /> {showDate && `${formatDate(s.date, { weekday: true })} · `}{formatRange(s.start, s.end)}
          </p>
          {s.log?.movedTo && <p className="mt-1 text-[11px] text-violet-300">Moved to {formatDate(s.log.movedTo.date)} {formatTime(s.log.movedTo.start)}</p>}
        </div>
        <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1", st.className)}>
          <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
          {st.label}
        </span>
      </div>
    </button>
  );
}

export function SessionModal({ session, onClose, now }: { session: SessionInstance | null; onClose: () => void; now: NairobiNow }) {
  if (!session) return null;
  return <SessionModalInner key={session.key} s={session} onClose={onClose} now={now} />;
}

function SessionModalInner({ s, onClose, now }: { s: SessionInstance; onClose: () => void; now: NairobiNow }) {
  const state = useAppState();
  const [notes, setNotes] = useState(s.log?.notes ?? "");
  const [mode, setMode] = useState<"view" | "reschedule" | "edit">("view");
  const [rsDate, setRsDate] = useState(s.date);
  const [rsStart, setRsStart] = useState(s.start);
  const [rsError, setRsError] = useState("");
  const [edit, setEdit] = useState({ title: s.title, start: s.start, end: s.end, category: s.category as Category, priority: s.priority as Priority });
  const [editError, setEditError] = useState("");

  const live = state.logs[s.key] ?? {};
  const status = live.status === "completed" ? "completed" : live.status === "in_progress" ? "in_progress" : live.status === "rescheduled" ? "rescheduled" : live.status === "postponed" ? "postponed" : s.status;
  const cat = CATEGORY_META[s.category];
  const duration = s.durationMin;

  const saveNotes = () => { actions.setLog(s.key, { notes }); toast("Notes saved"); };

  const submitReschedule = () => {
    if (!isValidDate(rsDate)) return setRsError("Enter a valid date.");
    if (!/^\d{2}:\d{2}$/.test(rsStart)) return setRsError("Enter a valid start time.");
    const startMin = timeToMinutes(rsStart);
    const endMin = startMin + duration;
    if (startMin < timeToMinutes(EARLIEST_STUDY) || endMin > timeToMinutes(LATEST_STUDY_END)) return setRsError(`Sessions must fall between ${formatTime(EARLIEST_STUDY)} and ${formatTime(LATEST_STUDY_END)} — late-night study is not allowed.`);
    if (rsDate < now.date || (rsDate === now.date && startMin < now.minutes)) return setRsError("Choose a time in the future.");
    const end = minutesToTime(endMin);
    const clashes = slotConflicts(state, rsDate, rsStart, end, now, s.key);
    if (clashes.length) return setRsError(`That slot clashes with ${clashes.map((c) => `${c.title} (${formatRange(c.start, c.end)})`).join(", ")}.`);
    if (s.source === "extra" && s.extraId) {
      actions.updateExtraSession(s.extraId, { date: rsDate, start: rsStart, end });
    } else {
      actions.rescheduleSession({ originKey: s.key, title: s.title, category: s.category, priority: s.priority, optional: s.optional, originLabel: `Moved from ${formatDate(s.date)}`, date: rsDate, start: rsStart, end });
    }
    toast(`Rescheduled to ${formatDate(rsDate)} ${formatTime(rsStart)}`);
    onClose();
  };

  const submitEdit = () => {
    if (!edit.title.trim()) return setEditError("Title is required.");
    if (timeToMinutes(edit.end) <= timeToMinutes(edit.start)) return setEditError("End time must be after the start time.");
    if (timeToMinutes(edit.start) < timeToMinutes(EARLIEST_STUDY) || timeToMinutes(edit.end) > timeToMinutes(LATEST_STUDY_END)) return setEditError(`Keep sessions between ${formatTime(EARLIEST_STUDY)} and ${formatTime(LATEST_STUDY_END)}.`);
    if (s.source === "template" && s.templateId) {
      const clash = state.templates.find((t) => t.id !== s.templateId && t.day === state.templates.find((x) => x.id === s.templateId)?.day && timeToMinutes(t.start) < timeToMinutes(edit.end) && timeToMinutes(edit.start) < timeToMinutes(t.end));
      if (clash) return setEditError(`Overlaps with ${clash.title} (${formatRange(clash.start, clash.end)}).`);
      actions.updateTemplate(s.templateId, { title: edit.title.trim(), start: edit.start, end: edit.end, category: edit.category, priority: edit.priority });
      toast("Activity updated for every week");
    } else if (s.extraId) {
      const clash = slotConflicts(state, s.date, edit.start, edit.end, now, s.key);
      if (clash.length) return setEditError(`Overlaps with ${clash[0].title}.`);
      actions.updateExtraSession(s.extraId, { title: edit.title.trim(), start: edit.start, end: edit.end, category: edit.category, priority: edit.priority });
      toast("Session updated");
    }
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={s.title} subtitle={`${formatDate(s.date, { weekday: true, long: true })} · ${formatRange(s.start, s.end)}`} size="md"
      footer={mode === "view" ? (
        <>
          {s.source === "extra" && s.extraId && (
            <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => { actions.removeExtraSession(s.extraId!); toast("Session removed"); onClose(); }}>Remove</Button>
          )}
          <Button variant="secondary" size="sm" icon={<Pencil size={14} />} onClick={() => setMode("edit")}>Edit</Button>
          {status !== "completed" && status !== "rescheduled" && status !== "postponed" && (
            <Button variant="secondary" size="sm" icon={<ArrowRightLeft size={14} />} onClick={() => setMode("reschedule")}>Reschedule</Button>
          )}
        </>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setMode("view")}>Back</Button>
      )}
    >
      {mode === "view" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={cn(cat.bg, cat.color)}>{cat.label}</Badge>
            <Badge tone={s.priority === 1 ? "accent" : s.priority === 2 ? "warning" : "neutral"}>Priority: {PRIORITY_LABEL[s.priority]}</Badge>
            <Badge tone={status === "completed" ? "success" : status === "missed" ? "danger" : status === "in_progress" ? "warning" : "info"}>{STATUS_META[status].label}</Badge>
            {s.originLabel && <Badge tone="accent">{s.originLabel}</Badge>}
          </div>

          {status === "rescheduled" && live.movedTo && (
            <Callout tone="info">
              This session was moved to <strong>{formatDate(live.movedTo.date, { weekday: true })} at {formatTime(live.movedTo.start)}</strong>.
              {!live.planId && <button className="ml-2 underline" onClick={() => { actions.undoReschedule(s.key); toast("Reschedule undone"); onClose(); }}>Undo</button>}
              {live.planId && <span className="ml-1">Undo it from the Recovery Planner.</span>}
            </Callout>
          )}
          {status === "postponed" && <Callout tone="warning">Postponed by a recovery plan. It will not count as missed. Undo the plan in the Recovery Planner to restore it.</Callout>}
          {status === "missed" && <Callout tone="danger">This session&apos;s time has passed without being completed. You can still mark it complete if you did the work, or reschedule it.</Callout>}

          {status !== "rescheduled" && status !== "postponed" && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {status !== "in_progress" && status !== "completed" && (
                <Button variant="primary" icon={<Play size={15} />} onClick={() => { actions.startSession(s.key); toast("Session started — focus time!"); }}>Start</Button>
              )}
              {status === "in_progress" && (
                <Button variant="success" icon={<Square size={15} />} onClick={() => { actions.finishSession(s.key); toast("Session finished and recorded"); }}>Finish</Button>
              )}
              {status !== "completed" && (
                <Button variant="success" icon={<CheckCircle2 size={15} />} onClick={() => { actions.completeSession(s.key); toast("Marked as completed"); }}>Mark complete</Button>
              )}
              {status === "completed" && (
                <Button variant="secondary" icon={<RotateCcw size={15} />} onClick={() => { actions.clearLogStatus(s.key); toast("Completion removed", "info"); }}>Undo completion</Button>
              )}
            </div>
          )}

          {(live.startedAt || live.finishedAt) && (
            <p className="text-xs text-muted">
              {live.startedAt && <>Started {new Date(live.startedAt).toLocaleTimeString("en-KE", { timeZone: "Africa/Nairobi", hour: "2-digit", minute: "2-digit" })}</>}
              {live.finishedAt && <> · Finished {new Date(live.finishedAt).toLocaleTimeString("en-KE", { timeZone: "Africa/Nairobi", hour: "2-digit", minute: "2-digit" })}</>}
            </p>
          )}

          <Field label="Personal notes" hint="What did you learn? What was hard? Saved to this session.">
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Understood equivalent fractions; still unsure about dividing decimals." />
          </Field>
          <div className="flex justify-end"><Button size="sm" variant="secondary" onClick={saveNotes}>Save notes</Button></div>
        </div>
      )}

      {mode === "reschedule" && (
        <div className="space-y-4">
          <Callout tone="info">Moving a session checks every other activity on that day so nothing is double-booked. Duration stays {duration} minutes.</Callout>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="New date"><Input type="date" value={rsDate} min={now.date} onChange={(e) => setRsDate(e.target.value)} /></Field>
            <Field label="New start time" hint={rsStart ? `Ends at ${formatTime(minutesToTime(timeToMinutes(rsStart) + duration))}` : undefined}><Input type="time" value={rsStart} onChange={(e) => setRsStart(e.target.value)} /></Field>
          </div>
          {rsError && <Callout tone="danger">{rsError}</Callout>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setMode("view")}>Cancel</Button>
            <Button onClick={submitReschedule} icon={<ArrowRightLeft size={15} />}>Confirm move</Button>
          </div>
        </div>
      )}

      {mode === "edit" && (
        <div className="space-y-4">
          {s.source === "template" && <Callout tone="warning">Editing a timetable activity changes it for every week of the programme.</Callout>}
          <Field label="Title"><Input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Start"><Input type="time" value={edit.start} onChange={(e) => setEdit({ ...edit, start: e.target.value })} /></Field>
            <Field label="End"><Input type="time" value={edit.end} onChange={(e) => setEdit({ ...edit, end: e.target.value })} /></Field>
            <Field label="Category">
              <Select value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as Category })}>
                {Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </Select>
            </Field>
            <Field label="Recovery priority">
              <Select value={edit.priority} onChange={(e) => setEdit({ ...edit, priority: Number(e.target.value) as Priority })}>
                {[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p} — {PRIORITY_LABEL[p]}</option>)}
              </Select>
            </Field>
          </div>
          {editError && <Callout tone="danger">{editError}</Callout>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setMode("view")}>Cancel</Button>
            <Button onClick={submitEdit} icon={<Pencil size={15} />}>Save changes</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
