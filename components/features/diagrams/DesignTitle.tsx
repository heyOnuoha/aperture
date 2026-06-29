"use client";

import { FC, useEffect, useState } from "react";
import { useDiagramStore } from "@/store/diagramStore";
import { diagramService } from "@/services/diagram.service";

/** Inline-editable design title in the studio header. Renames locally; persists
 *  on commit when the design is already saved. */
export const DesignTitle: FC = () => {
  const hasNodes = useDiagramStore((s) => !!s.diagram?.nodes.length);
  const title = useDiagramStore((s) => s.title);
  const setTitle = useDiagramStore((s) => s.setTitle);
  const [draft, setDraft] = useState(title);

  useEffect(() => setDraft(title), [title]);

  if (!hasNodes) return null;

  const commit = async () => {
    const next = draft.trim() || "Untitled";
    setTitle(next);
    setDraft(next);
    const { currentId } = useDiagramStore.getState();
    if (currentId && next !== title) {
      try { await diagramService.update(currentId, { title: next }); } catch { /* offline / not configured */ }
    }
  };

  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
      aria-label="Design title"
      title="Rename design"
      className="max-w-[220px] truncate rounded-[8px] border border-transparent bg-transparent px-2 py-1 font-display text-[14px] font-semibold text-ink outline-none hover:border-line focus:border-accent focus:bg-card"
    />
  );
};
