"use client";

import { FC, useEffect } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/hooks/useUser";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";
import { useDiagramStore } from "@/store/diagramStore";
import { diagramService } from "@/services/diagram.service";

/** Browse and open the signed-in user's saved designs, in place in the studio. */
export const OpenDesignsModal: FC<{ onClose: () => void }> = ({ onClose }) => {
  const qc = useQueryClient();
  const { user, loading } = useUser();
  const loadDiagram = useDiagramStore((s) => s.loadDiagram);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const list = useQuery({ queryKey: ["diagrams"], queryFn: () => diagramService.list(), enabled: !!user });
  useRealtimeDiagrams([["diagrams"]]);
  const del = useMutation({
    mutationFn: (id: string) => diagramService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["diagrams"] }),
  });

  const open = async (id: string) => {
    const rec = await diagramService.get(id);
    loadDiagram(rec.data.diagram, rec.data.overrides ?? {}, rec.id, rec.title);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div className="flex max-h-[70vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div className="font-display text-[15px] font-bold text-ink">Open a design</div>
          <button onClick={onClose} className="h-[30px] w-[30px] rounded-[9px] border border-line bg-card text-ink-soft hover:text-ink" aria-label="Close">✕</button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-3">
          {loading && <p className="p-3 text-[13px] text-muted">Loading…</p>}
          {!loading && !user && (
            <p className="p-3 text-[14px] text-ink-soft">
              <Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> to save and reopen designs.
            </p>
          )}
          {user && list.isLoading && <p className="p-3 text-[13px] text-muted">Loading your designs…</p>}
          {user && !list.isLoading && !list.data?.length && (
            <p className="p-3 text-[14px] text-ink-soft">No saved designs yet — hit Save to create one.</p>
          )}
          {user && !!list.data?.length && (
            <ul className="flex flex-col gap-1.5">
              {list.data.map((d) => (
                <li key={d.id} className="flex items-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5">
                  <button onClick={() => open(d.id)} className="min-w-0 flex-1 text-left">
                    <div className="truncate font-display text-[14px] font-semibold text-ink">{d.title}</div>
                    <div className="font-mono text-[11px] text-faint">{new Date(d.updatedAt).toLocaleDateString()} {d.isPublic && "· public"}</div>
                  </button>
                  <button onClick={() => open(d.id)} className="rounded-[8px] border border-line-3 bg-card px-3 py-1.5 text-[12.5px] font-semibold text-ink hover:bg-paper-2">Open</button>
                  <button onClick={() => del.mutate(d.id)} disabled={del.isPending} className="rounded-[8px] px-2 py-1.5 text-[12.5px] font-semibold text-faint hover:text-danger">Delete</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
