"use client";

import { useCallback, useMemo } from "react";
import { IPoint } from "@/interfaces/common.interface";
import { estimateH } from "@/lib/geometry";
import { computeLayout } from "@/lib/layout";
import { useDiagramStore } from "@/store/diagramStore";
import { useViewStore } from "@/store/viewStore";

/** Derives node heights and final positions (layered layout + manual overrides). */
export function useNodeGeometry() {
  const diagram = useDiagramStore((s) => s.diagram);
  const overrides = useDiagramStore((s) => s.overrides);
  const heights = useDiagramStore((s) => s.heights);
  const dir = useViewStore((s) => s.dir);

  const nodes = diagram?.nodes ?? [];
  const edges = diagram?.edges ?? [];

  const hMap = useMemo(() => {
    const m: Record<string, number> = {};
    nodes.forEach((n) => (m[n.id] = heights[n.id] || estimateH(n)));
    return m;
  }, [nodes, heights]);

  const pos = useMemo<Record<string, IPoint>>(
    () => ({ ...computeLayout(nodes, edges, hMap, dir), ...overrides }),
    [nodes, edges, hMap, dir, overrides]
  );

  const hOf = useCallback((id: string) => hMap[id] || 66, [hMap]);

  return { nodes, edges, hMap, pos, hOf, dir };
}
