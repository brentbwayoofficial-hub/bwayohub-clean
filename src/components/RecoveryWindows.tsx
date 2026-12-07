"use client";

import { useState } from "react";
import { Clock, Plus, X } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { EARLIEST_STUDY, LATEST_STUDY_END } from "@/lib/data/timetable";
import { dayName, formatRange, formatTime, timeToMinutes } from "@/lib/time";
import { Button, Callout, Card, cn, Field, Input, Select, Toggle } from "@/components/ui";

/* ---------------- Recovery windows ---------------- */
export function RecoveryWindows() {
  const state = useAppState();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ label: "", day: 6, start: "09:00", end: "11:00" });
  const [error, setError] = useState("");
  const add = () => {
    if (!form.label.trim()) return setError("Give the window a name.");
    if (timeToMinutes(form.end) <= timeToMinutes(form.start)) return setError("End must be after start.");
    if (timeToMinutes(form.start) < timeToMinutes(EARLIEST_STUDY) || timeToMinutes(form.end) > timeToMinutes(LATEST_STUDY_END)) return setError(`Windows must be between ${formatTime(EARLIEST_STUDY)} and ${formatTime(LATEST_STUDY_END)} to protect sleep.`);
    actions.addRecoveryWindow({ label: form.label.trim(), day: Number(form.day), start: form.start, end: form.end, available: true });
    setForm({ label: "", day: 6, start: "09:00", end: "11:00" });
    setError("");
    setAdding(false);
    toast("Recovery window added and marked available");
  };
  return (
    <Card title="Recovery windows" subtitle="Only windows switched ON can receive rescheduled sessions." icon={<Clock size={18} />} actions={<Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => setAdding((v) => !v)}>Add</Button>}>
      {adding && (
        <div className="mb-4 space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-3 animate-pop">
          <Field label="Name"><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Saturday after chores" /></Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Day">
              <Select value={form.day} onChange={(e) => setForm({ ...form, day: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => <option key={d} value={d}>{dayName(d)}</option>)}
                <option value={0}>Any weekday</option>
              </Select>
            </Field>
            <Field label="From"><Input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
            <Field label="To"><Input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
          </div>
          {error && <Callout tone="danger">{error}</Callout>}
          <div className="flex justify-end gap-2"><Button size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button><Button size="sm" onClick={add}>Save window</Button></div>
        </div>
      )}
      <div className="space-y-2">
        {state.recoveryWindows.map((w) => (
          <div key={w.id} className={cn("flex items-center gap-2 rounded-xl border px-3 py-2.5 transition", w.available ? "border-emerald-400/30 bg-emerald-500/5" : "border-line bg-surface2/40")}>
            <div className="flex-1">
              <Toggle checked={w.available} onChange={(v) => actions.updateRecoveryWindow(w.id, { available: v })} label={w.label} description={`${w.day === 0 ? "Mon–Fri" : dayName(w.day)} · ${formatRange(w.start, w.end)}`} />
            </div>
            <button className="text-muted hover:text-rose-300" aria-label="Remove window" onClick={() => actions.removeRecoveryWindow(w.id)}><X size={14} /></button>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted">Rule: study is never placed before {formatTime(EARLIEST_STUDY)} or after {formatTime(LATEST_STUDY_END)}, and never at 11:00 PM.</p>
    </Card>
  );
}

