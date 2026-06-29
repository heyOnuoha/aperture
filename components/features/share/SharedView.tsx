"use client";

import { FC } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { diagramService } from "@/services/diagram.service";
import { authorName, profileService } from "@/services/profile.service";
import { useRealtimeDiagrams } from "@/hooks/useRealtimeDiagrams";
import { useUser } from "@/hooks/useUser";
import { useDiagramStore } from "@/store/diagramStore";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Avatar } from "@/components/ui/Avatar";
import { LowPolyLogo } from "@/components/features/landing/LowPolyLogo";
import { ReadOnlyCanvas } from "./ReadOnlyCanvas";

/** Community detail page: view a published / shared design, then clone (remix). */
export const SharedView: FC<{ shareId: string }> = ({ shareId }) => {
  const router = useRouter();
  const { user } = useUser();
  const loadDiagram = useDiagramStore((s) => s.loadDiagram);
  const q = useQuery({ queryKey: ["share", shareId], queryFn: () => diagramService.getByShareId(shareId) });
  useRealtimeDiagrams([["share", shareId]]);

  const owner = q.data?.owner;
  const isOwner = !!user && !!owner && user.id === owner;
  const authors = useQuery({ queryKey: ["authors", owner], queryFn: () => profileService.getAuthors([owner!]), enabled: !!owner });
  const name = authorName(owner ? authors.data?.[owner] : null);

  const clone = () => {
    if (!q.data || isOwner) return;
    loadDiagram(q.data.data.diagram, q.data.data.overrides ?? {}, "", `${q.data.title} (copy)`);
    router.push("/studio");
  };

  const tags = q.data ? [...new Set(q.data.data.diagram.nodes.map((n) => n.type))] : [];

  return (
    <div className="min-h-screen bg-paper-2 text-ink">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/explore" className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink">
            <LowPolyLogo size={20} /> <span>← Explore</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={clone}
              disabled={!q.data || isOwner}
              title={isOwner ? "You can't remix your own design" : "Remix into Studio"}
              className="rounded-full bg-ink px-5 py-2 text-[13px] font-bold text-paper-2 hover:brightness-110 disabled:opacity-40"
            >
              {isOwner ? "Your design" : "⎘ Remix"}
            </button>
          </div>
        </div>

        {q.isLoading && <p className="text-[13px] text-muted">Loading…</p>}
        {q.error && <p className="text-[13px] text-danger">This design isn&apos;t available (it may be private).</p>}
        {q.data && (
          <>
            <div className="mb-3 flex items-center gap-2.5">
              <Avatar name={name} size={30} />
              <span className="text-[13.5px] font-semibold text-ink">{name}</span>
              <span className="font-mono text-[11.5px] text-faint">· {new Date(q.data.updatedAt).toLocaleDateString()}</span>
            </div>
            <h1 className="font-serif text-4xl font-semibold tracking-tight">{q.data.title}</h1>

            <div className="mt-6 h-[58vh] overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_20px_60px_-30px_rgba(40,30,80,.4)]">
              <ReadOnlyCanvas diagram={q.data.data.diagram} overrides={q.data.data.overrides} className="h-full w-full" />
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_260px]">
              <div>
                <h2 className="font-display text-[15px] font-bold text-ink">About</h2>
                <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-ink-soft">
                  {q.data.data.diagram.summary || "No description provided."}
                </p>
              </div>
              <aside>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">Components</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span key={t} className="rounded-full border border-line bg-card px-2.5 py-1 font-mono text-[11px] text-ink-soft">#{t}</span>
                  ))}
                </div>
                <div className="mt-5 font-mono text-[11px] text-faint">
                  {q.data.data.diagram.nodes.length} components · {q.data.data.diagram.edges.length} connections
                </div>
                <button onClick={clone} disabled={isOwner} className="mt-5 w-full rounded-full bg-gradient-to-br from-accent to-accent-ink px-5 py-2.5 text-[13px] font-bold text-white hover:brightness-110 disabled:opacity-40">
                  {isOwner ? "This is your design" : "Remix into Studio"}
                </button>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
