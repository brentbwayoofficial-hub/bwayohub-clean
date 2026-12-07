"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Bookmark, BookmarkCheck, ExternalLink as ExternalIcon, Library, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { actions, toast, useAppState } from "@/lib/store";
import type { Resource } from "@/lib/types";
import { Badge, Button, Callout, Card, cn, EmptyState, Field, Input, Modal, PageHeader, Select, Textarea, Toggle } from "@/components/ui";

const CATEGORIES = ["Mathematics", "Robotics", "Web Development", "Cybersecurity", "Programming", "STEM", "Career", "General"];

function validUrl(u: string): boolean {
  try { const x = new URL(u); return x.protocol === "http:" || x.protocol === "https:"; } catch { return false; }
}

type FormState = { title: string; url: string; category: string; description: string; needsConfirmation: boolean };
const emptyForm: FormState = { title: "", url: "", category: "General", description: "", needsConfirmation: false };

export default function ResourcesPage() {
  const state = useAppState();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => state.resources.filter((r) => {
    if (category !== "All" && r.category !== category) return false;
    if (onlyBookmarked && !r.bookmarked) return false;
    const q = query.trim().toLowerCase();
    return !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) || r.url.toLowerCase().includes(q);
  }), [state.resources, category, onlyBookmarked, query]);

  const pending = state.resources.filter((r) => r.needsConfirmation).length;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Curated links" title="Resource Library" subtitle="Every tool and course used in the programme, plus anything your teacher recommends." actions={<Button icon={<Plus size={15} />} onClick={() => setCreating(true)}>Add resource</Button>} />

      {pending > 0 && <Callout tone="warning">{pending} placeholder resource{pending === 1 ? "" : "s"} still need{pending === 1 ? "s" : ""} a confirmed link from your teacher. Edit them once you have the exact URL.</Callout>}

      <Card>
        <div className="grid gap-3 md:grid-cols-[1fr_200px_auto]">
          <div className="relative"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resources…" className="pl-9" /></div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}><option>All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
          <div className="flex items-center rounded-xl border border-line bg-surface2 px-3"><Toggle checked={onlyBookmarked} onChange={setOnlyBookmarked} label={<span className="text-xs">Bookmarked</span>} /></div>
        </div>
      </Card>

      {list.length === 0 ? (
        <EmptyState icon={<Library size={20} />} title="No resources match" description="Try a different search or add a new resource." action={<Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => setCreating(true)}>Add resource</Button>} />
      ) : (
        <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => (
            <div key={r.id} className={cn("card flex flex-col rounded-2xl border bg-surface p-4 shadow-card", r.needsConfirmation ? "border-dashed border-amber-400/40" : "border-line")}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Badge tone={r.needsConfirmation ? "warning" : "accent"}>{r.needsConfirmation ? "Awaiting confirmation" : r.category}</Badge>
                  <h3 className="mt-2 truncate text-base font-semibold text-ink">{r.title}</h3>
                </div>
                <button onClick={() => actions.updateResource(r.id, { bookmarked: !r.bookmarked })} className={cn("shrink-0 rounded-lg p-1.5 transition", r.bookmarked ? "text-accent2" : "text-muted hover:text-ink")} aria-label="Toggle bookmark">{r.bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}</button>
              </div>
              <p className="mt-1 flex-1 text-sm text-muted">{r.description}</p>
              {r.url && validUrl(r.url) ? (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 truncate text-sm font-medium text-accent2 hover:underline"><ExternalIcon size={13} /> {r.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>
              ) : (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300"><AlertCircle size={13} /> Link to be confirmed with teacher</p>
              )}
              <div className="mt-3 flex items-center justify-end gap-1 border-t border-line pt-3">
                <Button size="sm" variant="ghost" icon={<Pencil size={13} />} onClick={() => setEditing(r)}>Edit</Button>
                <Button size="sm" variant="ghost" icon={<Trash2 size={13} />} onClick={() => { if (confirm(`Remove "${r.title}" from the library?`)) { actions.removeResource(r.id); toast("Resource removed", "info"); } }}>Remove</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ResourceModal key={creating ? "create-open" : "create-closed"} open={creating} onClose={() => setCreating(false)} />
      <ResourceModal key={editing?.id ?? "edit-none"} open={!!editing} onClose={() => setEditing(null)} resource={editing ?? undefined} />
    </div>
  );
}

function ResourceModal({ open, onClose, resource }: { open: boolean; onClose: () => void; resource?: Resource }) {
  const [form, setForm] = useState<FormState>(resource ? { title: resource.title, url: resource.url, category: resource.category, description: resource.description, needsConfirmation: resource.needsConfirmation } : emptyForm);
  const [error, setError] = useState("");
  const submit = () => {
    if (!form.title.trim()) return setError("Title is required.");
    if (!form.needsConfirmation && !validUrl(form.url.trim())) return setError("Enter a full URL starting with http:// or https://, or mark it as awaiting confirmation.");
    if (form.url.trim() && !validUrl(form.url.trim())) return setError("That URL is not valid.");
    const payload = { title: form.title.trim(), url: form.url.trim(), category: form.category, description: form.description.trim(), needsConfirmation: form.needsConfirmation };
    if (resource) { actions.updateResource(resource.id, payload); toast("Resource updated"); }
    else { actions.addResource({ ...payload, bookmarked: false }); toast("Resource added"); setForm(emptyForm); }
    setError("");
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={resource ? "Edit resource" : "Add a learning resource"} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={submit}>{resource ? "Save changes" : "Add resource"}</Button></>}>
      <div className="space-y-3">
        <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Khan Academy — Fractions" /></Field>
        <Field label="URL" hint="Leave blank if you are still waiting for the exact link."><Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://" /></Field>
        <Field label="Category"><Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Description"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is it useful for?" /></Field>
        <div className="rounded-xl border border-line bg-surface2/50 px-3 py-2"><Toggle checked={form.needsConfirmation} onChange={(v) => setForm({ ...form, needsConfirmation: v })} label="Link still needs confirmation from my teacher" description="Shows as an editable placeholder until you add the URL." /></div>
        {error && <Callout tone="danger">{error}</Callout>}
      </div>
    </Modal>
  );
}
