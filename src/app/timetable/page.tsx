"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, CalendarRange, ChevronLeft, ChevronRight, Plus, Settings2 } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { instancesForDate, slotConflicts, weekDates, weekStats, type SessionInstance } from "@/lib/schedule";
import { CATEGORY_META, EARLIEST_STUDY, LATEST_STUDY_END } from "@/lib/data/timetable";
import { addDays, dayName, dayShort, formatDate, formatTime, isValidDate, mondayOf, timeToMinutes, weekdayOf, weekNumberFor } from "@/lib/time";
import type { Category } from "@/lib/types";
import { SessionCard, SessionModal } from "@/components/SessionCard";
import { Badge, Button, Callout, Card, cn, EmptyState, Field, Input, Modal, PageHeader, ProgressBar, Select, Tabs } from "@/components/ui";

type View = "week" | "day";

export default function TimetablePage() {
  const state = useAppState();
  const now = useNow();
  const [view, setView] = useState<View>("week");
  const [monday, setMonday] = useState(() => mondayOf(now.date));
  const [day, setDay] = useState(() => now.date);
  const [open, setOpen] = useState<SessionInstance | null>(null);
  const [showDates, setShowDates] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const dates = useMemo(() => weekDates(monday), [monday]);
  const byDate = useMemo(() => Object.fromEntries(dates.map((d) => [d, instancesForDate(state, d, now)])), [dates, state, now]);
  const stats = useMemo(() => weekStats(state, monday, now), [state, monday, now]);
  const dayList = useMemo(() => instancesForDate(state, day, now), [state, day, now]);
  const weekNo = weekNumberFor(monday, state.settings.programmeStart);
  const missed = dates.flatMap((d) => byDate[d]).filter((s) => s.status === "missed");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="My Timetable"
        subtitle="Five-day learning programme in Africa/Nairobi time. Click any activity to start, finish, add notes, edit or reschedule it."
        actions={
          <>
            <Button variant="secondary" icon={<Settings2 size={15} />} onClick={() => setShowDates((v) => !v)}>Programme dates</Button>
            <Button icon={<Plus size={15} />} onClick={() => setAddOpen(true)}>Add activity</Button>
          </>
        }
      />

      {showDates && <ProgrammeDates onClose={() => setShowDates(false)} />}

      {/* Week stats */}
      <Card className="animate-rise">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-ink">{weekNo >= 1 && weekNo <= 5 ? `Week ${weekNo}` : weekNo < 1 ? "Before programme start" : "After programme"}</h2>
              <span className="text-sm text-muted">{formatDate(monday)} – {formatDate(addDays(monday, 6))}</span>
              {monday === mondayOf(now.date) && <Badge tone="accent">Current week</Badge>}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
              <span className="text-emerald-300">● {stats.completed} completed</span>
              <span className="text-rose-300">● {stats.missed} missed</span>
              <span className="text-violet-300">● {stats.rescheduled} rescheduled</span>
              <span className="text-slate-300">● {stats.postponed} postponed</span>
              <span className="text-sky-300">● {stats.upcoming} upcoming</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <ProgressBar value={stats.percent} className="flex-1" />
              <span className="text-sm font-bold text-ink">{stats.percent}%</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={<ChevronLeft size={14} />} onClick={() => { setMonday(addDays(monday, -7)); setDay(addDays(day, -7)); }}>Prev</Button>
            <Button variant="secondary" size="sm" onClick={() => { setMonday(mondayOf(now.date)); setDay(now.date); }}>Today</Button>
            <Button variant="secondary" size="sm" onClick={() => { setMonday(addDays(monday, 7)); setDay(addDays(day, 7)); }}>Next <ChevronRight size={14} /></Button>
          </div>
        </div>
      </Card>

      {missed.length > 0 && (
        <Callout tone="danger">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span><AlertTriangle size={12} className="mr-1 inline" /> {missed.length} session{missed.length === 1 ? "" : "s"} missed this week: {missed.map((m) => m.title).join(", ")}. Open a session to complete or reschedule it, or use the Recovery Planner.</span>
          </div>
        </Callout>
      )}

      <Tabs<View> value={view} onChange={setView} tabs={[{ id: "week", label: "Weekly calendar", icon: <CalendarRange size={15} /> }, { id: "day", label: "Daily schedule", icon: <CalendarDays size={15} /> }]} className="w-fit" />

      {view === "week" ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
          {dates.map((d, i) => {
            const list = byDate[d];
            const isToday = d === now.date;
            return (
              <div key={d} className={cn("rounded-2xl border p-2.5 transition", isToday ? "border-accent/50 bg-accent/5" : "border-line bg-surface/50", i >= 5 && list.length === 0 && "xl:opacity-70")}>
                <button className="mb-2 flex w-full items-center justify-between px-1" onClick={() => { setDay(d); setView("day"); }}>
                  <span className={cn("text-xs font-bold uppercase tracking-wider", isToday ? "text-accent" : "text-muted")}>{dayShort(i + 1)}</span>
                  <span className={cn("grid h-7 w-7 place-items-center rounded-full text-xs font-bold", isToday ? "bg-gradient-to-br from-accent to-accent2 text-white" : "text-ink")}>{d.slice(8)}</span>
                </button>
                <div className="space-y-2">
                  {list.length === 0 && <p className="px-1 py-4 text-center text-[11px] text-muted">{i >= 5 ? "Rest day" : "No sessions"}</p>}
                  {list.map((s) => <SessionCard key={s.key} s={s} compact onOpen={setOpen} />)}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">{dayName(weekdayOf(day))}</h2>
              <p className="text-sm text-muted">{formatDate(day, { long: true })}{day === now.date && " · Today"}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setDay(addDays(day, -1))}><ChevronLeft size={14} /></Button>
              <Input type="date" value={day} onChange={(e) => isValidDate(e.target.value) && setDay(e.target.value)} className="w-auto" />
              <Button variant="secondary" size="sm" onClick={() => setDay(addDays(day, 1))}><ChevronRight size={14} /></Button>
            </div>
          </div>
          {dayList.length === 0 ? (
            <EmptyState icon={<CalendarDays size={20} />} title="No sessions on this day" description="Use 'Add activity' to schedule something, or move a session here from another day." action={<Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => setAddOpen(true)}>Add activity</Button>} />
          ) : (
            <ol className="relative space-y-3 border-l border-line pl-5">
              {dayList.map((s) => (
                <li key={s.key} className="relative">
                  <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-base bg-accent" />
                  <p className="mb-1 text-xs font-mono text-muted">{formatTime(s.start)}</p>
                  <SessionCard s={s} onOpen={setOpen} />
                </li>
              ))}
            </ol>
          )}
        </Card>
      )}

      <SessionModal session={open} onClose={() => setOpen(null)} now={now} />
      <AddActivityModal key={`${view === "day" ? day : now.date}-${addOpen}`} open={addOpen} onClose={() => setAddOpen(false)} defaultDate={view === "day" ? day : now.date} />
    </div>
  );
}

function ProgrammeDates({ onClose }: { onClose: () => void }) {
  const state = useAppState();
  const [start, setStart] = useState(state.settings.programmeStart);
  const [end, setEnd] = useState(state.settings.holidayEnd);
  const [error, setError] = useState("");
  const save = () => {
    if (!isValidDate(start) || !isValidDate(end)) return setError("Enter valid dates.");
    if (end <= start) return setError("The holiday end date must be after the programme start date.");
    actions.updateSettings({ programmeStart: start, holidayEnd: end });
    toast("Programme dates updated");
    onClose();
  };
  return (
    <Card title="Programme dates" subtitle="Week 1 begins on the Monday of the start date. Template sessions are generated until the holiday ends." className="animate-pop">
      <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
        <Field label="Programme start date" hint={`Week 1 Monday: ${formatDate(mondayOf(start || state.settings.programmeStart), { weekday: true })}`}><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label="School holiday end date"><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
        <div className="flex gap-2 pb-5"><Button onClick={save}>Save</Button><Button variant="ghost" onClick={onClose}>Cancel</Button></div>
      </div>
      {error && <div className="mt-3"><Callout tone="danger">{error}</Callout></div>}
    </Card>
  );
}

function AddActivityModal({ open, onClose, defaultDate }: { open: boolean; onClose: () => void; defaultDate: string }) {
  const state = useAppState();
  const now = useNow();
  const [form, setForm] = useState({ title: "", category: "mathematics" as Category, date: defaultDate, start: "10:00", end: "11:00" });
  const [error, setError] = useState("");
  const submit = () => {
    if (!form.title.trim()) return setError("Give the activity a title.");
    if (!isValidDate(form.date)) return setError("Enter a valid date.");
    if (timeToMinutes(form.end) <= timeToMinutes(form.start)) return setError("End time must be after start time.");
    if (timeToMinutes(form.start) < timeToMinutes(EARLIEST_STUDY) || timeToMinutes(form.end) > timeToMinutes(LATEST_STUDY_END)) return setError(`Keep study between ${formatTime(EARLIEST_STUDY)} and ${formatTime(LATEST_STUDY_END)}.`);
    const clash = slotConflicts(state, form.date, form.start, form.end, now);
    if (clash.length) return setError(`Clashes with ${clash[0].title} (${formatTime(clash[0].start)}–${formatTime(clash[0].end)}).`);
    actions.addExtraSession({ title: form.title.trim(), category: form.category, date: form.date, start: form.start, end: form.end, priority: 3, optional: false, originLabel: "Added manually" });
    toast("Activity added");
    setForm({ ...form, title: "" });
    setError("");
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Add a one-off activity" subtitle="Appears only on the chosen date. Conflicts with existing sessions are blocked." footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={submit} icon={<Plus size={15} />}>Add activity</Button></>}>
      <div className="space-y-3">
        <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Extra fractions practice" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Category"><Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>{Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select></Field>
          <Field label="Date"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Start"><Input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
          <Field label="End"><Input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
        </div>
        {error && <Callout tone="danger">{error}</Callout>}
      </div>
    </Modal>
  );
}
