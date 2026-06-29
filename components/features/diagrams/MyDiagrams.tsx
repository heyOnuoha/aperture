"use client";

import { FC } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/hooks/useUser";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";
import { useDiagramStore } from "@/store/diagramStore";
import { diagramService } from "@/services/diagram.service";

/** The signed-in user's saved diagrams: open into the studio, or delete. */
export const MyDiagrams: FC = () => {
  const router = useRouter();
  const qc = useQueryClient();
  const { user, loading } = useUser();
  const loadDiagram = useDiagramStore((s) => s.loadDiagram);

  const list = useQuery({
    queryKey: ["diagrams"],
    queryFn: () => diagramService.list(),
    enabled: !!user,
  });
  useRealtimeDiagrams([["diagrams"]]);

  const del = useMutation({
    mutationFn: (id: string) => diagramService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["diagrams"] }),
  });

  const open = async (id: string) => {
    const rec = await diagramService.get(id);
    loadDiagram(rec.data.diagram, rec.data.overrides ?? {}, rec.id, rec.title);
    router.push("/studio");
  };

  if (loading) return <p className="text-[13px] text-muted">Loading…</p>;
  if (!user)
    return (
      <p className="text-[14px] text-ink-soft">
        <Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> to save and revisit your designs.
      </p>
    );

  if (list.isLoading) return <p className="text-[13px] text-muted">Loading your designs…</p>;
  if (list.error)
    return (
      <div className="rounded-xl border border-danger-line bg-danger-soft p-4 text-[13px]">
        <p className="font-semibold text-danger">Couldn&apos;t load your designs.</p>
        <p className="mt-1 font-mono text-[11.5px] text-ink-soft">{(list.error as Error)?.message}</p>
        <p className="mt-2 text-ink-soft">
          First run? Create the <span className="font-mono">diagrams</span> table + RLS in Supabase — see{" "}
          <span className="font-mono">supabase/SETUP.md</span>.
        </p>
      </div>
    );
  if (!list.data?.length)
    return (
      <p className="text-[14px] text-ink-soft">
        No saved designs yet. <Link href="/studio" className="font-semibold text-accent-ink hover:underline">Open the studio</Link> and hit Save.
      </p>
    );

  return (
    <ul className="flex flex-col gap-2">
      {list.data.map((d) => (
        <li key={d.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
          <button onClick={() => open(d.id)} className="min-w-0 flex-1 text-left">
            <div className="truncate font-display text-[14px] font-semibold text-ink">{d.title}</div>
            <div className="font-mono text-[11px] text-faint">
              {new Date(d.updatedAt).toLocaleDateString()} {d.isPublic && "· public"}
            </div>
          </button>
          <button onClick={() => open(d.id)} className="rounded-[8px] border border-line-3 bg-card px-3 py-1.5 text-[12.5px] font-semibold text-ink hover:bg-paper-2">Open</button>
          <button onClick={() => del.mutate(d.id)} disabled={del.isPending} className="rounded-[8px] px-2 py-1.5 text-[12.5px] font-semibold text-faint hover:text-danger">Delete</button>
        </li>
      ))}
    </ul>
  );
};
