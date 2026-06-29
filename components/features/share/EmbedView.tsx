"use client";

import { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { diagramService } from "@/services/diagram.service";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";
import { ReadOnlyCanvas } from "./ReadOnlyCanvas";

/** Minimal chrome-less embed of a public diagram (for iframes). */
export const EmbedView: FC<{ shareId: string }> = ({ shareId }) => {
  const q = useQuery({ queryKey: ["embed", shareId], queryFn: () => diagramService.getByShareId(shareId) });
  useRealtimeDiagrams([["embed", shareId]]);

  if (q.isLoading) return <div className="grid h-screen place-items-center bg-paper text-[12px] text-muted">Loading…</div>;
  if (q.error || !q.data) return <div className="grid h-screen place-items-center bg-paper text-[12px] text-danger">Unavailable</div>;

  return (
    <div className="h-screen w-screen bg-paper">
      <ReadOnlyCanvas diagram={q.data.data.diagram} overrides={q.data.data.overrides} className="h-full w-full" />
    </div>
  );
};
