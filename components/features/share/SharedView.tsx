"use client";

import { FC } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { diagramService } from "@/services/diagram.service";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";
import { useDiagramStore } from "@/store/diagramStore";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LowPolyLogo } from "@/components/features/landing/LowPolyLogo";
import { ReadOnlyCanvas } from "./ReadOnlyCanvas";

/** Read-only page for a shared diagram, with a "fork into the studio" action. */
export const SharedView: FC<{ shareId: string }> = ({ shareId }) => {
  const router = useRouter();
  const loadDiagram = useDiagramStore((s) => s.loadDiagram);
  const q = useQuery({ queryKey: ["share", shareId], queryFn: () => diagramService.getByShareId(shareId) });
  useRealtimeDiagrams([["share", shareId]]);

  const fork = () => {
    if (!q.data) return;
    loadDiagram(q.data.data.diagram, q.data.data.overrides ?? {}, "", `${q.data.title} (copy)`);
    router.push("/studio");
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper-2 text-ink">
      <header className="flex items-center justify-between border-b border-line bg-surface px-5 py-3">
        <Link href="/" className="flex items-center gap-2">
          <LowPolyLogo size={24} />
          <span className="font-display text-[15px] font-bold tracking-tight">Aperture</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={fork} disabled={!q.data} className="rounded-full bg-ink px-4 py-2 text-[13px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-50">
            Open a copy in Studio
          </button>
        </div>
      </header>

      <main className="relative min-h-0 flex-1">
        {q.isLoading && <div className="absolute inset-0 grid place-items-center text-[13px] text-muted">Loading…</div>}
        {q.error && <div className="absolute inset-0 grid place-items-center text-[13px] text-danger">This design isn&apos;t available (it may be private).</div>}
        {q.data && (
          <>
            <div className="absolute left-5 top-4 z-10 rounded-full border border-line bg-card px-3.5 py-1.5 font-display text-[13px] font-semibold text-ink shadow-sm">
              {q.data.title}
            </div>
            <ReadOnlyCanvas
              diagram={q.data.data.diagram}
              overrides={q.data.data.overrides}
              className="h-full w-full bg-paper"
            />
          </>
        )}
      </main>
    </div>
  );
};
