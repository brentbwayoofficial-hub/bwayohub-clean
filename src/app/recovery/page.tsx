"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CalendarX2, Check, Clock, History, LifeBuoy, Plus, RotateCcw, Sparkles, Trash2, Undo2, Wand2, X } from "lucide-react";
import { actions, getState, toast, useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { instancesForDate, weekDates, type SessionInstance } from "@/lib/schedule";
import { generateRecoveryPlan, previewPlanState, sessionsOverlappingEvent } from "@/lib/recovery";
import { CATEGORY_META, EARLIEST_STUDY, LATEST_STUDY_END, PRIORITY_LABEL } from "@/lib/data/timetable";
import { addDays, dayName, dayShort, formatDate, formatDateTime, formatRange, formatTime, isValidDate, mondayOf, timeToMinutes } from "@/lib/time";
import type { AppState, ConflictReport, RecoveryPlan } from "@/lib/types";
import { Badge, Button, Callout, Card, Checkbox, cn, EmptyState, Field, Input, Modal, PageHeader, Textarea } from "@/components/ui";
import { RecoveryWindows } from "@/components/RecoveryWindows";

export default function RecoveryPage() {
  const state = useAppState();
  const now = useNow();
  const [reportOpen, setReportOpen] = useState(false);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);

  const activePlan = state.plans.find((p) => p.id === activePlanId) ?? null;
  const openConflicts = state.conflicts;
  const availableWindows = state.recoveryWindows.filter((w) => w.available).length;

  const generate = (conflict: ConflictReport) => {
    const plan = generateRecoveryPlan(getState(), conflict, now);
    actions.savePlan(plan);
    setActivePlanId(plan.id);
    toast(plan.moves.length ? `Plan ready: ${plan.moves.length} session(s) rescheduled` : "Plan ready — review the recommendations", plan.moves.length ? "success" : "info");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligent scheduling"
        title="Recovery Planner"
        subtitle="Life happens — family meetings, celebrations, school activities and appointments. Report the conflict and the planner rebuilds your week without double-booking or sacrificing sleep."
        actions={<Button size="lg" icon={<CalendarX2 size={18} />} onClick={() => setReportOpen(true)}>REPORT A SCHEDULE CONFLICT</Button>}
      />

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { icon: <LifeBuoy size={16} />, title: "Protects Mathematics", text: "Maths sessions get the first available recovery slot." },
          { icon: <Sparkles size={16} />, title: "Prioritises deadlines", text: "Project work is placed before Friday's review where possible." },
          { icon: <Clock size={16} />, title: "No double-booking", text: "Only free time inside windows you marked available is used." },
          { icon: <AlertTriangle size={16} />, title: "Sleep is sacred", text: `Nothing is ever scheduled after ${formatTime(LATEST_STUDY_END)}. Too much to fit? It recommends reducing the week's load.` },
        ].map((r) => (
          <div key={r.title} className="card rounded-2xl border border-line bg-surface p-4">
            <div className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-accent/15 text-accent">{r.icon}</div>
            <p className="text-sm font-semibold text-ink">{r.title}</p>
            <p className="text-xs text-muted">{r.text}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Conflicts */}
          <Card title="Reported conflicts" subtitle="Each report can generate a recovery plan you approve before anything changes." icon={<CalendarX2 size={18} />}>
            {openConflicts.length === 0 ? (
              <EmptyState icon={<CalendarX2 size={20} />} title="No schedule conflicts reported" description="When an unexpected event clashes with your timetable, report it here and generate a recovery plan." action={<Button size="sm" onClick={() => setReportOpen(true)} icon={<Plus size={14} />}>Report a conflict</Button>} />
            ) : (
              <div className="space-y-3">
                {openConflicts.map((c) => {
                  const plan = state.plans.find((p) => p.id === c.planId);
                  const sessions = instancesForDate(state, c.date, now).filter((s) => c.affectedKeys.includes(s.key));
                  return (
                    <div key={c.id} className={cn("rounded-2xl border p-4 transition", activePlan?.conflictId === c.id ? "border-accent/50 bg-accent/5" : "border-line bg-surface2/50")}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-ink">{c.description || "Personal event"}</p>
                            {plan?.status === "applied" && <Badge tone="success">Plan applied</Badge>}
                            {plan?.status === "proposed" && <Badge tone="warning">Plan awaiting approval</Badge>}
                            {plan?.status === "undone" && <Badge>Plan undone</Badge>}
                            {plan?.status === "rejected" && <Badge tone="danger">Plan rejected</Badge>}
                            {!plan && <Badge tone="info">No plan yet</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-muted">
                            {formatDate(c.date, { weekday: true, long: true })}
                            {c.startTime && c.durationHours ? ` · ${formatTime(c.startTime)} for ${c.durationHours} h` : " · all day"}
                            {" · "}{sessions.length} session{sessions.length === 1 ? "" : "s"} affected: {sessions.map((s) => s.title).join(", ") || "—"}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {plan && plan.status !== "undone" && plan.status !== "rejected" && (
                            <Button size="sm" variant="secondary" onClick={() => setActivePlanId(plan.id)}>View plan</Button>
                          )}
                          {(!plan || plan.status === "undone" || plan.status === "rejected") && (
                            <Button size="sm" icon={<Wand2 size={14} />} onClick={() => generate(c)}>GENERATE RECOVERY PLAN</Button>
                          )}
                          {plan?.status === "proposed" && (
                            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => generate(c)}>Regenerate</Button>
                          )}
                          {plan?.status !== "applied" && (
                            <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={() => { actions.removeConflict(c.id); if (activePlan?.conflictId === c.id) setActivePlanId(null); toast("Report removed", "info"); }}>Delete</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {activePlan && <PlanView plan={activePlan} state={state} onClose={() => setActivePlanId(null)} />}

          {/* History */}
          {state.plans.length > 0 && (
            <Card title="Plan history" icon={<History size={18} />} subtitle="Applied plans can be undone at any time — originals are restored exactly.">
              <div className="space-y-2">
                {state.plans.map((p) => {
                  const c = state.conflicts.find((x) => x.id === p.conflictId);
                  return (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface2/50 px-3 py-2 text-sm">
                      <div>
                        <span className="font-medium text-ink">{c?.description || "Personal event"}</span>
                        <span className="text-muted"> · {c ? formatDate(c.date) : "—"} · {p.moves.length} moved, {p.postponed.length} postponed · {formatDateTime(p.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={p.status === "applied" ? "success" : p.status === "proposed" ? "warning" : p.status === "rejected" ? "danger" : "neutral"}>{p.status}</Badge>
                        <Button size="sm" variant="ghost" onClick={() => setActivePlanId(p.id)}>View</Button>
                        {p.status === "applied" && <Button size="sm" variant="danger" icon={<Undo2 size={13} />} onClick={() => { actions.undoPlan(p.id); toast("Recovery plan undone — original timetable restored", "info"); }}>Undo</Button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>

        <RecoveryWindows />
      </div>

      {availableWindows === 0 && (
        <Callout tone="warning">No recovery windows are marked available yet. The planner only uses time you have explicitly approved — switch on at least one window in the panel.</Callout>
      )}

      <ReportConflictModal key={reportOpen ? "report-open" : "report-closed"} open={reportOpen} onClose={() => setReportOpen(false)} onCreated={(id) => { const c = getState().conflicts.find((x) => x.id === id); if (c) generate(c); }} />
    </div>
  );
}

/* ---------------- Report conflict form ---------------- */
function ReportConflictModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const state = useAppState();
  const now = useNow();
  const [date, setDate] = useState(now.date);
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("");
  const [manualSelected, setManualSelected] = useState<string[] | null>(null);
  const [error, setError] = useState("");

  const sessions = useMemo(() => (isValidDate(date) ? instancesForDate(state, date, now).filter((s) => !["completed", "rescheduled", "postponed"].includes(s.status)) : []), [state, date, now]);
  // Until the student edits the list manually, affected sessions are derived from the event time.
  const selected = manualSelected ?? sessionsOverlappingEvent(sessions, startTime || undefined, duration ? Number(duration) : undefined);
  const setTouched = (_v: boolean) => setManualSelected(null);

  const submit = () => {
    if (!isValidDate(date)) return setError("Choose a valid event date.");
    if (startTime && !duration) return setError("Add the event duration (in hours) or clear the start time.");
    if (duration && (isNaN(Number(duration)) || Number(duration) <= 0 || Number(duration) > 24)) return setError("Duration must be between 0.5 and 24 hours.");
    if (sessions.length === 0) return setError("There are no learning sessions on that date, so nothing needs recovering.");
    if (selected.length === 0) return setError("Select at least one affected session.");
    const id = actions.addConflict({ date, description: description.trim(), startTime: startTime || undefined, durationHours: duration ? Number(duration) : undefined, affectedKeys: selected });
    toast("Conflict recorded — generating recovery plan");
    onClose();
    setTimeout(() => onCreated(id), 0);
  };

  return (
    <Modal open={open} onClose={onClose} title="Report a schedule conflict" subtitle="Tell the planner what is happening and which sessions it affects." size="lg"
      footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={submit} icon={<Wand2 size={15} />}>Submit & GENERATE RECOVERY PLAN</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Event date"><Input type="date" value={date} onChange={(e) => { setDate(e.target.value); setTouched(false); }} /></Field>
          <Field label="Event description (optional)"><Textarea className="min-h-[42px]" rows={1} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Family meeting, cousin's wedding, clinic appointment" /></Field>
          <Field label="Event start time (optional)" hint="Leave blank if the whole day is taken."><Input type="time" value={startTime} onChange={(e) => { setStartTime(e.target.value); setTouched(false); }} /></Field>
          <Field label="Event duration in hours (optional)"><Input type="number" min={0.5} max={24} step={0.5} value={duration} onChange={(e) => { setDuration(e.target.value); setTouched(false); }} placeholder="e.g. 3" /></Field>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-muted">Affected learning sessions on {isValidDate(date) ? formatDate(date, { weekday: true }) : "—"}</p>
          {sessions.length === 0 ? (
            <Callout tone="info">No active learning sessions on this date. {isValidDate(date) && (new Date(date + "T00:00:00Z").getUTCDay() === 0 || new Date(date + "T00:00:00Z").getUTCDay() === 6) ? "It is a weekend — nothing to recover." : "Check the programme dates in Settings if you expected sessions here."}</Callout>
          ) : (
            <div className="rounded-xl border border-line bg-surface2/40 p-1">
              {sessions.map((s) => (
                <Checkbox key={s.key} checked={selected.includes(s.key)} onChange={() => setManualSelected(selected.includes(s.key) ? selected.filter((k) => k !== s.key) : [...selected, s.key])} label={s.title} sub={`${formatRange(s.start, s.end)} · ${CATEGORY_META[s.category].label} · ${PRIORITY_LABEL[s.priority]}`} />
              ))}
            </div>
          )}
        </div>
        {error && <Callout tone="danger">{error}</Callout>}
      </div>
    </Modal>
  );
}

/* ---------------- Plan view ---------------- */
function PlanView({ plan, state, onClose }: { plan: RecoveryPlan; state: AppState; onClose: () => void }) {
  const now = useNow();
  const conflict = state.conflicts.find((c) => c.id === plan.conflictId);
  const preview = useMemo(() => (plan.status === "applied" ? state : previewPlanState(state, plan)), [state, plan]);
  const weeks = useMemo(() => {
    const set = new Set<string>();
    if (conflict) set.add(mondayOf(conflict.date));
    plan.moves.forEach((m) => set.add(mondayOf(m.toDate)));
    return [...set].sort();
  }, [conflict, plan]);

  return (
    <Card glow title={plan.status === "applied" ? "Applied recovery plan" : plan.status === "proposed" ? "Proposed recovery plan" : `Recovery plan (${plan.status})`} subtitle={conflict ? `${conflict.description || "Personal event"} · ${formatDate(conflict.date, { weekday: true })}` : undefined} icon={<Wand2 size={18} />}
      actions={<Button size="sm" variant="ghost" onClick={onClose}>Close</Button>}>
      <div className="space-y-6">
        {/* Explanations */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface2/40 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Why these changes</p>
            <ul className="space-y-2 text-sm text-ink/90">
              {plan.explanations.map((e, i) => <li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" />{e}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-surface2/40 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Recommendations</p>
            {plan.recommendations.length === 0 ? <p className="text-sm text-emerald-300">Everything fits. No workload reduction is needed.</p> : (
              <ul className="space-y-2 text-sm text-amber-100">
                {plan.recommendations.map((r, i) => <li key={i} className="flex gap-2"><AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-300" />{r}</li>)}
              </ul>
            )}
          </div>
        </div>

        {/* Moves */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Rescheduled activities ({plan.moves.length})</p>
          {plan.moves.length === 0 ? <p className="text-sm text-muted">No activities could be rescheduled.</p> : (
            <div className="space-y-2">
              {plan.moves.map((m) => (
                <div key={m.originKey} className="grid gap-2 rounded-xl border border-line bg-surface2/40 p-3 text-sm md:grid-cols-[1fr_auto_1fr_2fr] md:items-center">
                  <div><p className={cn("text-[11px] font-semibold uppercase", CATEGORY_META[m.category].color)}>{CATEGORY_META[m.category].label} · {PRIORITY_LABEL[m.priority]}</p><p className="font-semibold text-ink">{m.title}</p><p className="text-xs text-muted line-through">{formatDate(m.fromDate, { weekday: true })} {formatTime(m.fromStart)}</p></div>
                  <ArrowRight size={16} className="hidden text-accent md:block" />
                  <div className="rounded-lg bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">{formatDate(m.toDate, { weekday: true })} · {formatRange(m.toStart, m.toEnd)}</div>
                  <p className="text-xs text-muted">{m.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Postponed */}
        {plan.postponed.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Postponed activities ({plan.postponed.length})</p>
            <div className="space-y-2">
              {plan.postponed.map((p) => (
                <div key={p.originKey} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-sm">
                  <div><p className="font-semibold text-ink">{p.title}</p><p className="text-xs text-muted">{formatDate(p.fromDate, { weekday: true })} {formatTime(p.fromStart)} · {PRIORITY_LABEL[p.priority]}</p></div>
                  <p className="max-w-md text-xs text-amber-100">{p.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timetable comparison */}
        {weeks.map((monday) => (
          <div key={monday} className="grid gap-4 lg:grid-cols-2">
            <MiniWeek title={`Original timetable · week of ${formatDate(monday)}`} state={state} monday={monday} highlight={plan.moves.map((m) => m.originKey).concat(plan.postponed.map((p) => p.originKey))} nowDate={now.date} />
            <MiniWeek title={`Revised timetable · week of ${formatDate(monday)}`} state={preview} monday={monday} highlight={[]} revised planId={plan.id} nowDate={now.date} />
          </div>
        ))}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface2/40 p-4">
          {plan.status === "proposed" && (
            <>
              <p className="text-sm text-muted">Nothing changes until you approve. You can undo the plan afterwards.</p>
              <div className="flex gap-2">
                <Button variant="ghost" icon={<X size={15} />} onClick={() => { actions.rejectPlan(plan.id); toast("Plan rejected", "info"); }}>Reject</Button>
                <Button variant="success" icon={<Check size={15} />} onClick={() => { actions.applyPlan(plan.id); toast("Recovery plan applied — timetable updated"); }}>Approve & apply changes</Button>
              </div>
            </>
          )}
          {plan.status === "applied" && (
            <>
              <p className="text-sm text-emerald-300">This plan is live on your timetable.</p>
              <Button variant="danger" icon={<Undo2 size={15} />} onClick={() => { actions.undoPlan(plan.id); toast("Recovery plan undone — original timetable restored", "info"); }}>Undo recovery plan</Button>
            </>
          )}
          {(plan.status === "undone" || plan.status === "rejected") && <p className="text-sm text-muted">This plan is no longer active. Generate a new plan from the conflict report if needed.</p>}
        </div>
      </div>
    </Card>
  );
}

function MiniWeek({ title, state, monday, highlight, revised, planId, nowDate }: { title: string; state: AppState; monday: string; highlight: string[]; revised?: boolean; planId?: string; nowDate: string }) {
  const now = useNow();
  const dates = weekDates(monday);
  return (
    <div className="rounded-2xl border border-line bg-surface2/30 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
      <div className="grid grid-cols-7 gap-1.5">
        {dates.map((d, i) => {
          const list: SessionInstance[] = instancesForDate(state, d, now);
          return (
            <div key={d} className={cn("min-h-[90px] rounded-lg border p-1", d === nowDate ? "border-accent/40" : "border-line/60")}>
              <p className="mb-1 text-center text-[10px] font-bold text-muted">{dayShort(i + 1)} {d.slice(8)}</p>
              <div className="space-y-1">
                {list.map((s) => {
                  const isHighlight = highlight.includes(s.key);
                  const isNew = revised && s.planId === planId;
                  const moved = s.status === "rescheduled" || s.status === "postponed";
                  return (
                    <div key={s.key} title={`${s.title} ${formatRange(s.start, s.end)}`} className={cn("truncate rounded px-1 py-0.5 text-[9px] leading-tight", isNew ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40" : isHighlight ? "bg-rose-500/20 text-rose-200 line-through" : moved ? "bg-surface3 text-muted line-through" : cn(CATEGORY_META[s.category].bg, CATEGORY_META[s.category].color))}>
                      {formatTime(s.start).replace(":00", "")} {s.title}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
