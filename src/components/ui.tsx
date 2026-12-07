"use client";

import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle, Check, CheckCircle2, ExternalLink as ExternalIcon, Info, X } from "lucide-react";
import { useToasts } from "@/lib/store";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ---------------- Layout ---------------- */
export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between animate-rise">
      <div>
        {eyebrow && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, icon, actions, children, className, glow, padding = true }: {
  title?: string; subtitle?: string; icon?: ReactNode; actions?: ReactNode; children?: ReactNode; className?: string; glow?: boolean; padding?: boolean;
}) {
  return (
    <section className={cn("card relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card backdrop-blur", glow && "card-glow", padding && "p-5", className)}>
      {(title || actions) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {icon && <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">{icon}</div>}
            <div>
              {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
              {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

/* ---------------- Buttons ---------------- */
type Variant = "primary" | "secondary" | "ghost" | "danger" | "success" | "outline";
const variants: Record<Variant, string> = {
  primary: "bg-gradient-to-r from-accent to-accent2 text-white shadow-glow hover:brightness-110",
  secondary: "bg-surface2 text-ink hover:bg-surface3 border border-line",
  ghost: "text-muted hover:text-ink hover:bg-surface2",
  danger: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30 hover:bg-rose-500/25",
  success: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30 hover:bg-emerald-500/25",
  outline: "border border-accent/50 text-accent hover:bg-accent/10",
};
export function Button({ variant = "primary", size = "md", icon, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg"; icon?: ReactNode }) {
  const sizes = { sm: "h-8 px-3 text-xs gap-1.5", md: "h-10 px-4 text-sm gap-2", lg: "h-12 px-6 text-base gap-2" };
  return (
    <button
      className={cn("inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]", variants[variant], sizes[size], className)}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ className, children, label, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button aria-label={label} title={label} className={cn("grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-surface2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40", className)} {...props}>
      {children}
    </button>
  );
}

/* ---------------- Badges & progress ---------------- */
export function Badge({ children, className, tone = "neutral" }: { children: ReactNode; className?: string; tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info" }) {
  const tones = {
    neutral: "bg-surface2 text-muted ring-line",
    accent: "bg-accent/15 text-accent ring-accent/30",
    success: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/30",
    warning: "bg-amber-500/10 text-amber-300 ring-amber-400/30",
    danger: "bg-rose-500/10 text-rose-300 ring-rose-400/30",
    info: "bg-sky-500/10 text-sky-300 ring-sky-400/30",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1", tones[tone], className)}>{children}</span>;
}

export function ProgressBar({ value, color, className, size = "md", showValue }: { value: number; color?: string; className?: string; size?: "sm" | "md" | "lg"; showValue?: boolean }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const h = { sm: "h-1.5", md: "h-2.5", lg: "h-3.5" }[size];
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className={cn("w-full overflow-hidden rounded-full bg-surface3", h)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn("h-full rounded-full transition-all duration-700 ease-out", !color && "bg-gradient-to-r from-accent to-accent2")} style={{ width: `${v}%`, background: color }} />
      </div>
      {showValue && <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-ink">{v}%</span>}
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 6, color, children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-surface3" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} strokeLinecap="round" className="fill-none transition-all duration-700" style={{ stroke: color ?? "var(--accent)", strokeDasharray: c, strokeDashoffset: c - (v / 100) * c }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-xs font-bold text-ink">{children ?? `${Math.round(v)}%`}</div>
    </div>
  );
}

export function StatCard({ label, value, sub, icon, accent = "var(--accent)", progress }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode; accent?: string; progress?: number }) {
  return (
    <div className="card group relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5">
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40" style={{ background: accent }} />
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
        {icon && <span className="text-muted" style={{ color: accent }}>{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
      {typeof progress === "number" && <ProgressBar value={progress} color={accent} size="sm" className="mt-3" />}
    </div>
  );
}

/* ---------------- Forms ---------------- */
const fieldBase = "w-full rounded-xl border border-line bg-surface2 px-3 py-2 text-sm text-ink placeholder:text-muted/70 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-50";
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldBase, className)} {...props} />;
}
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(fieldBase, "appearance-none", className)} {...props}>{children}</select>;
}
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldBase, "min-h-[88px] resize-y", className)} {...props} />;
}
export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-semibold text-muted">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
      {error && <span className="mt-1 flex items-center gap-1 text-[11px] text-rose-300"><AlertCircle size={12} />{error}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; description?: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 text-left">
      <span>
        {label && <span className="block text-sm font-medium text-ink">{label}</span>}
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-gradient-to-r from-accent to-accent2" : "bg-surface3")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </span>
    </button>
  );
}

export function Checkbox({ checked, onChange, label, sub, disabled }: { checked: boolean; onChange: () => void; label: ReactNode; sub?: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onChange} className={cn("group flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-surface2 disabled:opacity-50", checked && "opacity-90")}>
      <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition", checked ? "border-transparent bg-gradient-to-br from-accent to-accent2 text-white" : "border-line bg-surface2 group-hover:border-accent/50")}>
        {checked && <Check size={13} strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className={cn("block text-sm text-ink", checked && "line-through decoration-muted/60 text-muted")}>{label}</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
    </button>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: string; icon?: ReactNode; count?: number }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn("flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1", className)} role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={t.id === value} onClick={() => onChange(t.id)} className={cn("flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition", t.id === value ? "bg-gradient-to-r from-accent/25 to-accent2/20 text-ink shadow-inner ring-1 ring-accent/40" : "text-muted hover:bg-surface2 hover:text-ink")}>
          {t.icon}
          {t.label}
          {typeof t.count === "number" && <span className="rounded-full bg-surface3 px-1.5 text-[10px] text-muted">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, subtitle, children, footer, size = "md" }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; footer?: ReactNode; size?: "sm" | "md" | "lg" | "xl" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-5xl" };
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={cn("animate-pop max-h-[92vh] w-full overflow-hidden rounded-t-3xl border border-line bg-base shadow-2xl sm:rounded-3xl", sizes[size])} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-ink">{title}</h3>
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          <IconButton label="Close" onClick={onClose}><X size={18} /></IconButton>
        </div>
        <div className="max-h-[calc(92vh-130px)] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- Misc ---------------- */
export function EmptyState({ icon, title, description, action, compact }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode; compact?: boolean }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-line text-center", compact ? "px-4 py-6" : "px-6 py-12")}>
      {icon && <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-surface2 text-muted">{icon}</div>}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-accent2 hover:underline", className)}>
      {children}
      <ExternalIcon size={13} />
    </a>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">{children}</h3>
      {right}
    </div>
  );
}

export function Callout({ tone = "info", children }: { tone?: "info" | "warning" | "success" | "danger"; children: ReactNode }) {
  const tones = {
    info: "border-sky-400/30 bg-sky-500/10 text-sky-100",
    warning: "border-amber-400/30 bg-amber-500/10 text-amber-100",
    success: "border-emerald-400/30 bg-emerald-500/10 text-emerald-100",
    danger: "border-rose-400/30 bg-rose-500/10 text-rose-100",
  };
  const Icon = tone === "success" ? CheckCircle2 : tone === "info" ? Info : AlertCircle;
  return (
    <div className={cn("callout flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs", tones[tone])}>
      <Icon size={14} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function ToastViewport() {
  const toasts = useToasts();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={cn("animate-pop pointer-events-auto flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm shadow-xl backdrop-blur", t.kind === "success" && "border-emerald-400/30 bg-emerald-500/15 text-emerald-100", t.kind === "error" && "border-rose-400/30 bg-rose-500/15 text-rose-100", t.kind === "info" && "border-sky-400/30 bg-sky-500/15 text-sky-100")}>
          {t.kind === "success" ? <CheckCircle2 size={16} /> : t.kind === "error" ? <AlertCircle size={16} /> : <Info size={16} />}
          {t.message}
        </div>
      ))}
    </div>
  );
}
