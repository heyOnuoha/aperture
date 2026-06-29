"use client";

import { FC } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { diagramService } from "@/services/diagram.service";
import { authorName, profileService } from "@/services/profile.service";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";
import { Avatar } from "@/components/ui/Avatar";
import { ReadOnlyCanvas } from "@/components/features/share/ReadOnlyCanvas";

/** Public designs feed — card grid with live canvas thumbnails + author. */
export const ExploreList: FC = () => {
  const q = useQuery({ queryKey: ["explore"], queryFn: () => diagramService.listPublished() });
  useRealtimeDiagrams([["explore"]]);

  const ids = (q.data ?? []).map((d) => d.owner);
  const authors = useQuery({
    queryKey: ["authors", [...new Set(ids)].sort().join(",")],
    queryFn: () => profileService.getAuthors([...new Set(ids)]),
    enabled: ids.length > 0,
  });

  if (q.isLoading) return <p className="text-[13px] text-muted">Loading…</p>;
  if (q.error)
    return (
      <div className="rounded-xl border border-danger-line bg-danger-soft p-4 text-[13px]">
        <p className="font-semibold text-danger">Couldn&apos;t load the feed.</p>
        <p className="mt-1 font-mono text-[11.5px] text-ink-soft">{(q.error as Error)?.message}</p>
      </div>
    );
  if (!q.data?.length) return <p className="text-[14px] text-ink-soft">No published designs yet — publish one from the studio&apos;s Share menu.</p>;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {q.data.map((d) => {
        const author = authors.data?.[d.owner];
        const name = authorName(author);
        return (
          <Link key={d.id} href={`/s/${d.shareId}`} className="group overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-accent/60 hover:shadow-[0_8px_28px_rgba(40,30,80,.1)]">
            <div className="h-44 overflow-hidden border-b border-line bg-paper">
              <ReadOnlyCanvas diagram={d.data.diagram} overrides={d.data.overrides} className="pointer-events-none h-full w-full" />
            </div>
            <div className="p-4">
              <div className="truncate font-display text-[15px] font-bold text-ink group-hover:text-accent-ink">{d.title}</div>
              <div className="mt-2 flex items-center gap-2">
                <Avatar name={name} size={22} />
                <span className="truncate text-[12.5px] text-ink-soft">{name}</span>
                <span className="ml-auto font-mono text-[11px] text-faint">{new Date(d.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};
