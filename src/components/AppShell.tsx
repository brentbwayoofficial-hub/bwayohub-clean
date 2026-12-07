"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BookOpen, Bot, Calendar, ChevronLeft, ChevronRight, Code2, Gauge, Library, LifeBuoy, Menu,
  Settings, ShieldCheck, Sigma, Trophy, X, Zap,
} from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { useMounted, useNow } from "@/lib/hooks";
import { diffDays, formatDate, mondayOf } from "@/lib/time";
import { currentWeek } from "@/lib/schedule";
import { cn, ToastViewport } from "@/components/ui";

export const NAV = [
  { href: "/", label: "Dashboard", icon: Gauge },
  { href: "/timetable", label: "My Timetable", icon: Calendar },
  { href: "/recovery", label: "Recovery Planner", icon: LifeBuoy },
  { href: "/mathematics", label: "Mathematics Lab", icon: Sigma },
  { href: "/robotics", label: "Robotics Lab", icon: Bot },
  { href: "/web-development", label: "Web Development", icon: Code2 },
  { href: "/cybersecurity", label: "Cybersecurity Centre", icon: ShieldCheck },
  { href: "/challenges", label: "Weekly Challenges", icon: Trophy },
  { href: "/progress", label: "Progress Tracker", icon: BookOpen },
  { href: "/resources", label: "Resource Library", icon: Library },
];

function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 text-white shadow-glow">
        <Zap size={20} strokeWidth={2.5} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-black tracking-[0.18em] text-ink">NEXTLEVEL <span className="text-gradient">HUB</span></p>
          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted">LEARN · BUILD · EXPERIMENT · IMPROVE</p>
        </div>
      )}
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const state = useAppState();
  const mounted = useMounted();
  const pathname = usePathname();
  const now = useNow();
  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = state.settings.sidebarCollapsed;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.settings.theme);
  }, [state.settings.theme]);

  const week = currentWeek(state, now);
  const daysToStart = diffDays(mondayOf(state.settings.programmeStart), now.date);
  const weekLabel = week < 1 ? `Starts in ${daysToStart} day${daysToStart === 1 ? "" : "s"}` : week > 5 ? "Programme complete" : `Week ${week} of 5`;

  const navItems = (compact: boolean) => (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              active ? "bg-gradient-to-r from-accent/25 to-accent2/10 text-ink ring-1 ring-accent/40" : "text-muted hover:bg-surface2 hover:text-ink",
              compact && "justify-center px-0",
            )}
          >
            {active && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-accent to-accent2" />}
            <Icon size={18} className={cn("shrink-0 transition", active ? "text-accent" : "group-hover:text-accent2")} />
            {!compact && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
      <Link
        href="/settings"
        title="Settings"
        onClick={() => setMobileOpen(false)}
        className={cn("mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition", pathname === "/settings" ? "bg-gradient-to-r from-accent/25 to-accent2/10 text-ink ring-1 ring-accent/40" : "text-muted hover:bg-surface2 hover:text-ink", compact && "justify-center px-0")}
      >
        <Settings size={18} className="shrink-0" />
        {!compact && <span>Settings & Data</span>}
      </Link>
    </nav>
  );

  if (!mounted) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="animate-float flex flex-col items-center gap-4">
          <Logo />
          <div className="h-1 w-40 overflow-hidden rounded-full bg-surface3"><div className="h-full w-1/2 animate-[shimmer_1.2s_linear_infinite] bg-gradient-to-r from-accent to-accent2" style={{ backgroundSize: "200% 100%" }} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-base2/70 p-4 backdrop-blur-xl transition-all duration-300 lg:flex", collapsed ? "w-[84px]" : "w-[268px]")}>
        <div className={cn("mb-6 flex items-center", collapsed ? "justify-center" : "justify-between")}>
          <Logo compact={collapsed} />
        </div>
        {navItems(collapsed)}
        <div className={cn("mt-4 rounded-2xl border border-line bg-surface p-3", collapsed && "p-2 text-center")}>
          {!collapsed ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Programme</p>
              <p className="text-sm font-semibold text-ink">{weekLabel}</p>
              <p className="text-xs text-muted">{formatDate(now.date, { weekday: true })}</p>
              <p className="mt-1 text-xs font-mono text-accent2">{now.timeLabel} EAT</p>
            </>
          ) : (
            <p className="text-[10px] font-mono text-accent2">{now.timeLabel}</p>
          )}
        </div>
        <button
          onClick={() => actions.updateSettings({ sidebarCollapsed: !collapsed })}
          className="mt-3 flex h-9 items-center justify-center gap-2 rounded-xl border border-line text-xs text-muted transition hover:bg-surface2 hover:text-ink"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Collapse</>}
        </button>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-base2/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <button onClick={() => setMobileOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink" aria-label="Open navigation">
          <Menu size={20} />
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="animate-pop absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col border-r border-line bg-base p-4">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setMobileOpen(false)} className="grid h-9 w-9 place-items-center rounded-xl text-muted" aria-label="Close navigation"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto">{navItems(false)}</div>
            <div className="mt-3 rounded-2xl border border-line bg-surface p-3 text-xs text-muted">
              <p className="font-semibold text-ink">{weekLabel}</p>
              <p>{formatDate(now.date, { weekday: true })} · {now.timeLabel} EAT</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom quick nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-line bg-base2/90 px-2 py-1.5 backdrop-blur-xl lg:hidden" aria-label="Quick navigation">
        {NAV.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium", active ? "text-accent" : "text-muted")}>
              <Icon size={18} />
              <span className="truncate">{item.label.split(" ")[0] === "My" ? item.label.split(" ")[1] : item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>

      <main className={cn("min-h-screen px-4 pb-24 pt-6 transition-all duration-300 md:px-8 lg:pb-10", collapsed ? "lg:pl-[116px]" : "lg:pl-[300px]")}>
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
      <ToastViewport />
    </div>
  );
}
