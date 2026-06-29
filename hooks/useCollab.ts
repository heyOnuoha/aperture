"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { ICollabCursor } from "@/interfaces/collab.interface";
import { IDiagram } from "@/interfaces/diagram.interface";
import { IPoint } from "@/interfaces/common.interface";
import { createClient } from "@/lib/supabase/client";
import { useDiagramStore } from "@/store/diagramStore";

const COLORS = ["#14a89a", "#d6469b", "#5b8def", "#e0575a", "#c79a17", "#7c5cff"];
const hash = (s: string) => Array.from(s).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

interface ICollab {
  online: number;
  cursors: ICollabCursor[];
  sendCursor: (p: IPoint) => void;
}

/**
 * Real-time co-editing for a saved diagram over a Supabase Realtime channel.
 * Presence + broadcast cursors, plus a last-write-wins full-snapshot sync of the
 * diagram + manual positions. Inert (no-op) when collab can't run.
 */
export function useCollab(diagramId: string | null, name: string): ICollab {
  const [cursors, setCursors] = useState<Record<string, ICollabCursor>>({});
  const [online, setOnline] = useState(1);
  const chanRef = useRef<RealtimeChannel | null>(null);
  const applyingRemote = useRef(false);
  const sendTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const self = useMemo(
    () => ({ id: Math.random().toString(36).slice(2), name, color: COLORS[hash(name) % COLORS.length] }),
    [name]
  );

  useEffect(() => {
    const supabase = createClient();
    if (!supabase || !diagramId) return;

    const channel = supabase.channel(`diagram:${diagramId}`, {
      config: { broadcast: { self: false }, presence: { key: self.id } },
    });
    chanRef.current = channel;

    channel
      .on("broadcast", { event: "cursor" }, ({ payload }) => {
        const c = payload as ICollabCursor;
        setCursors((cur) => ({ ...cur, [c.id]: c }));
      })
      .on("broadcast", { event: "sync" }, ({ payload }) => {
        const { diagram, overrides } = payload as { diagram: IDiagram; overrides: Record<string, IPoint> };
        applyingRemote.current = true;
        useDiagramStore.getState().applyRemote(diagram, overrides);
        applyingRemote.current = false;
      })
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        setOnline(Object.keys(state).length || 1);
      })
      .on("presence", { event: "leave" }, ({ key }) => {
        setCursors((cur) => {
          const next = { ...cur };
          delete next[key];
          return next;
        });
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") await channel.track({ name: self.name, color: self.color });
      });

    // broadcast local diagram edits (debounced LWW snapshot), skipping echoes
    const unsub = useDiagramStore.subscribe((state, prev) => {
      if (applyingRemote.current) return;
      if (state.diagram === prev.diagram && state.overrides === prev.overrides) return;
      if (sendTimer.current) clearTimeout(sendTimer.current);
      sendTimer.current = setTimeout(() => {
        if (!state.diagram) return;
        channel.send({ type: "broadcast", event: "sync", payload: { diagram: state.diagram, overrides: state.overrides } });
      }, 180);
    });

    return () => {
      unsub();
      if (sendTimer.current) clearTimeout(sendTimer.current);
      supabase.removeChannel(channel);
      chanRef.current = null;
      setCursors({});
      setOnline(1);
    };
  }, [diagramId, self]);

  const sendCursor = (p: IPoint) => {
    const channel = chanRef.current;
    if (!channel) return;
    channel.send({ type: "broadcast", event: "cursor", payload: { id: self.id, name: self.name, color: self.color, x: p.x, y: p.y } });
  };

  return { online, cursors: Object.values(cursors), sendCursor };
}
