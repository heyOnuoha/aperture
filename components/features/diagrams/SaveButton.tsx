"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useUser } from "@/hooks/useUser";
import { useDiagramStore } from "@/store/diagramStore";
import { diagramService } from "@/services/diagram.service";

/** Save / update the current diagram (+ manual positions). Gated on sign-in. */
export const SaveButton: FC = () => {
  const { user, loading } = useUser();
  const hasNodes = useDiagramStore((s) => !!s.diagram?.nodes.length);
  const currentId = useDiagramStore((s) => s.currentId);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading || !hasNodes) return null;

  if (!user) {
    return (
      <Link href="/login" className="rounded-[9px] border border-line bg-card px-3 py-[6px] text-[12.5px] font-semibold text-ink-soft hover:text-ink">
        Sign in to save
      </Link>
    );
  }

  const start = () => {
    const s = useDiagramStore.getState();
    setTitle(s.title !== "Untitled" ? s.title : (s.diagram?.summary?.slice(0, 48) ?? "Untitled"));
    setError(null);
    setOpen(true);
  };

  const save = async () => {
    const s = useDiagramStore.getState();
    if (!s.diagram) return;
    setBusy(true);
    setError(null);
    try {
      const data = { diagram: s.diagram, overrides: s.overrides };
      const rec = s.currentId
        ? await diagramService.update(s.currentId, { title: title || "Untitled", data })
        : await diagramService.create(title || "Untitled", data);
      s.setSaved(rec.id, rec.title);
      setOpen(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 1600);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={start}
        className="rounded-[9px] border border-line bg-card px-3 py-[6px] text-[12.5px] font-bold text-ink hover:bg-paper-2"
      >
        {saved ? "Saved ✓" : currentId ? "Save" : "Save"}
      </button>

      {open && (
        <div className="absolute right-0 top-[38px] z-50 w-64 rounded-xl border border-line bg-card p-3 shadow-[0_8px_28px_rgba(40,30,80,.18)]">
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-faint">{currentId ? "Update design" : "Save design"}</div>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") setOpen(false); }}
            placeholder="Title"
            className="w-full rounded-[8px] border border-line-3 bg-card px-2.5 py-2 text-[13px] text-ink outline-none focus:border-accent"
          />
          {error && <p className="mt-1.5 text-[12px] text-danger">{error}</p>}
          <div className="mt-2.5 flex justify-end gap-2">
            <button onClick={() => setOpen(false)} className="rounded-[8px] px-3 py-1.5 text-[12.5px] font-semibold text-ink-soft hover:text-ink">Cancel</button>
            <button onClick={save} disabled={busy} className="rounded-[8px] bg-ink px-3 py-1.5 text-[12.5px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-50">
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
