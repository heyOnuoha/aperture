"use client";

import { FC } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { diagramService } from "@/services/diagram.service";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";

/** Public designs feed. */
export const ExploreList: FC = () => {
  const q = useQuery({ queryKey: ["explore"], queryFn: () => diagramService.listPublic() });
  useRealtimeDiagrams([["explore"]]);

  if (q.isLoading) return <p className="text-[13px] text-muted">Loading…</p>;
  if (q.error) return <p className="text-[13px] text-danger">Couldn&apos;t load the feed.</p>;
  if (!q.data?.length) return <p className="text-[14px] text-ink-soft">No public designs yet. Be the first — share one from the studio.</p>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {q.data.map((d) => (
        <Link
          key={d.id}
          href={`/s/${d.shareId}`}
          className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/50"
        >
          <div className="mb-8 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">design</div>
          <div className="font-display text-[15px] font-bold text-ink group-hover:text-accent-ink">{d.title}</div>
          <div className="mt-1 font-mono text-[11px] text-faint">Updated {new Date(d.updatedAt).toLocaleDateString()}</div>
        </Link>
      ))}
    </div>
  );
};
