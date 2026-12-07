"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui";
import { Sigma } from "lucide-react";

const grid = "rgba(148,163,184,0.12)";

export function MathProgressChart({ series, baseline, height = 240 }: { series: { label: string; score: number; date: string }[]; baseline: number; height?: number }) {
  if (series.length <= 1) {
    return (
      <EmptyState compact icon={<Sigma size={20} />} title="No assessment scores recorded yet" description={`Your chart begins at the ${baseline}% baseline. Record a weekly assessment score in the Mathematics Lab to plot real progress.`} />
    );
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={series} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="mathFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.5} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={grid} vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
        <Tooltip formatter={(v) => [`${v}%`, "Score"]} />
        <ReferenceLine y={baseline} stroke="var(--accent-2)" strokeDasharray="4 4" label={{ value: `Baseline ${baseline}%`, fill: "var(--muted)", fontSize: 11, position: "insideTopRight" }} />
        <Area type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.5} fill="url(#mathFill)" dot={{ r: 4, fill: "var(--accent)", strokeWidth: 0 }} activeDot={{ r: 6 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function WeeklyCompletionChart({ weeks, height = 220 }: { weeks: { week: number; percent: number; completed: number; missed: number; scheduled: number }[]; height?: number }) {
  const data = weeks.map((w) => ({ name: `Week ${w.week}`, Completed: w.completed, Missed: w.missed, Remaining: Math.max(0, w.scheduled - w.completed - w.missed), percent: w.percent }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={22}>
        <CartesianGrid stroke={grid} vertical={false} />
        <XAxis dataKey="name" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip cursor={{ fill: "rgba(148,163,184,0.08)" }} />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--muted)" }} />
        <Bar dataKey="Completed" stackId="a" fill="#34d399" radius={[0, 0, 4, 4]} />
        <Bar dataKey="Missed" stackId="a" fill="#fb7185" />
        <Bar dataKey="Remaining" stackId="a" fill="rgba(148,163,184,0.25)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function WeeklyPercentLine({ weeks, height = 200 }: { weeks: { week: number; percent: number }[]; height?: number }) {
  const data = weeks.map((w) => ({ name: `W${w.week}`, percent: w.percent }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={grid} vertical={false} />
        <XAxis dataKey="name" tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
        <Tooltip formatter={(v) => [`${v}%`, "Completion"]} />
        <Line type="monotone" dataKey="percent" stroke="var(--accent-2)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--accent-2)", strokeWidth: 0 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function TrackBarChart({ items, height = 220 }: { items: { name: string; percent: number; color: string }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={items} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }} barSize={16}>
        <CartesianGrid stroke={grid} horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "rgba(148,163,184,0.08)" }} formatter={(v) => [`${v}%`, "Progress"]} />
        <Bar dataKey="percent" radius={[0, 8, 8, 0]} label={{ position: "right", fill: "var(--muted)", fontSize: 11, formatter: (v: unknown) => `${v}%` }}>
          {items.map((it) => <Cell key={it.name} fill={it.color} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ActivityDonut({ completed, missed, rescheduled, upcoming, height = 220 }: { completed: number; missed: number; rescheduled: number; upcoming: number; height?: number }) {
  const data = [
    { name: "Completed", value: completed, color: "#34d399" },
    { name: "Missed", value: missed, color: "#fb7185" },
    { name: "Rescheduled", value: rescheduled, color: "#a78bfa" },
    { name: "Upcoming", value: upcoming, color: "rgba(148,163,184,0.35)" },
  ].filter((d) => d.value > 0);
  if (!data.length) return <EmptyState compact title="No activity yet" description="Sessions will appear here once the programme starts." />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
          {data.map((d) => <Cell key={d.name} fill={d.color} />)}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--muted)" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
