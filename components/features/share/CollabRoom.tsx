"use client";

import { FC, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { diagramService } from "@/services/diagram.service";
import { useDiagramStore } from "@/store/diagramStore";
import { Canvas } from "@/components/features/canvas/Canvas";
import { CollabLayer } from "@/components/features/studio/CollabLayer";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LowPolyLogo } from "@/components/features/landing/LowPolyLogo";

/** Live, editable collaboration room (invite link). Loads the diagram into the
 *  studio store keyed by its real id, so the owner (in /studio) and everyone here
 *  share one Realtime channel and co-edit with live cursors + snapshot sync.
 *  Visitors edit in-session; only the owner can persist (RLS). */
export const CollabRoom: FC<{ shareId: string }> = ({ shareId }) => {
  const router = useRouter();
  const loadDiagram = useDiagramStore((s) => s.loadDiagram);
  const [ready, setReady] = useState(false);
  const q = useQuery({ queryKey: ["live", shareId], queryFn: () => diagramService.getByShareId(shareId) });

  useEffect(() => {
    if (q.data && !ready) {
      loadDiagram(q.data.data.diagram, q.data.data.overrides ?? {}, q.data.id, q.data.title);
      setReady(true);
    }
  }, [q.data, ready, loadDiagram]);

  const clone = () => {
    const s = useDiagramStore.getState();
    if (s.diagram) loadDiagram(s.diagram, s.overrides, "", `${s.title} (copy)`);
    router.push("/studio");
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-paper-2 text-ink">
      <header className="flex flex-shrink-0 items-center justify-between border-b border-line bg-surface px-5 py-2.5">
        <Link href="/" className="flex items-center gap-2">
          <LowPolyLogo size={22} />
          <span className="font-display text-[14px] font-bold tracking-tight">Aperture</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {q.data && <span className="truncate font-display text-[13px] font-semibold text-ink">{q.data.title}</span>}
          <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent-ink">live · editable</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={clone} disabled={!ready} className="rounded-full bg-ink px-4 py-2 text-[13px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-50">
            Save a copy
          </button>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 bg-paper">
        {q.isLoading && <div className="absolute inset-0 grid place-items-center text-[13px] text-muted">Loading…</div>}
        {q.error && (
          <div className="absolute inset-0 grid place-items-center px-6 text-center text-[13px] text-danger">
            This design isn&apos;t available to collaborate on — the owner must enable the live link from the Share menu.
          </div>
        )}
        {ready && (
          <>
            <Canvas onDetailChange={() => {}} onExportPrompt={() => {}} />
            <CollabLayer />
          </>
        )}
      </main>
    </div>
  );
};
