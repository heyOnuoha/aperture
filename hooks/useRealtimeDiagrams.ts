"use client";

import { useEffect } from "react";
import { QueryKey, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

/**
 * Subscribe to Supabase Realtime changes on the `diagrams` table and invalidate
 * the given React Query keys so lists / shared views refresh live. No-op when
 * Supabase isn't configured. (Enable Realtime for the table in the dashboard.)
 */
export function useRealtimeDiagrams(keys: QueryKey[]) {
  const qc = useQueryClient();
  const dep = JSON.stringify(keys);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`rt-diagrams-${dep}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "diagrams" }, () => {
        keys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep]);
}
