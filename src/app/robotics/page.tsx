"use client";

import { useState } from "react";
import { Bot, Boxes, CircuitBoard, Cpu } from "lucide-react";
import { useAppState } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { ROBOTICS_TRACKS } from "@/lib/data/curriculum";
import { roboticsProgress, trackProgress } from "@/lib/progress";
import { clampWeek, currentWeek } from "@/lib/schedule";
import { TrackPanel } from "@/components/TrackPanel";
import { Callout, PageHeader, Ring, StatCard, Tabs } from "@/components/ui";

type TrackId = "tinkercad" | "coglabs" | "design3d";

export default function RoboticsPage() {
  const state = useAppState();
  const now = useNow();
  const [tab, setTab] = useState<TrackId>("tinkercad");
  const week = clampWeek(currentWeek(state, now));
  const overall = roboticsProgress(state);
  const track = ROBOTICS_TRACKS.find((t) => t.id === tab)!;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Simulation first" title="Robotics Lab" subtitle="Circuits, AI robotics and 3D design — all in the browser. No VEX kits or purchased equipment required." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <Ring value={overall.percent} color="#22d3ee" size={64} />
          <div><p className="text-xs uppercase tracking-wider text-muted">Overall</p><p className="text-lg font-bold text-ink">{overall.done}/{overall.total}</p><p className="text-xs text-muted">lessons</p></div>
        </div>
        {ROBOTICS_TRACKS.map((t) => {
          const p = trackProgress(state, t);
          const icon = t.id === "tinkercad" ? <CircuitBoard size={18} /> : t.id === "coglabs" ? <Cpu size={18} /> : <Boxes size={18} />;
          return <StatCard key={t.id} label={t.title} value={`${p.percent}%`} sub={`${p.done}/${p.total} lessons`} icon={icon} accent="#22d3ee" progress={p.percent} />;
        })}
      </div>

      <Tabs<TrackId> value={tab} onChange={setTab} tabs={[
        { id: "tinkercad", label: "Tinkercad Circuits", icon: <CircuitBoard size={15} /> },
        { id: "coglabs", label: "CogLabs & AI Robotics", icon: <Cpu size={15} /> },
        { id: "design3d", label: "3D Design", icon: <Boxes size={15} /> },
      ]} />

      <TrackPanel key={tab} track={track} currentWeek={week} accent="#22d3ee" />

      <Callout tone="info"><Bot size={12} className="mr-1 inline" /> Tip: Friday&apos;s “Robotics Weekly Challenge” session is the time to finish the week project listed above. Add screenshots to the matching Weekly Challenge as evidence.</Callout>
    </div>
  );
}
