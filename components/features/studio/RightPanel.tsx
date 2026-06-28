"use client";

import { FC } from "react";
import { useDiagramStore } from "@/store/diagramStore";
import { CoveragePanel } from "@/components/features/coverage/CoveragePanel";
import { NodeInspector } from "@/components/features/inspector/NodeInspector";

/** Right rail: node inspector when a node is selected, otherwise coverage + design map. */
export const RightPanel: FC = () => {
  const selected = useDiagramStore((s) => s.selected);
  const node = useDiagramStore((s) => s.diagram?.nodes.find((n) => n.id === s.selected) ?? null);
  const nodeCount = useDiagramStore((s) => s.diagram?.nodes.length ?? 0);
  const edgeCount = useDiagramStore((s) => s.diagram?.edges.length ?? 0);

  return (
    <aside className="flex w-[304px] flex-shrink-0 flex-col border-l border-line bg-surface">
      {selected && node ? <NodeInspector node={node} /> : <CoveragePanel />}
      <div className="border-t border-line px-3.5 py-2.5 font-mono text-[11px] text-faint">
        {nodeCount} component{nodeCount === 1 ? "" : "s"} · {edgeCount} connection{edgeCount === 1 ? "" : "s"}
      </div>
    </aside>
  );
};
