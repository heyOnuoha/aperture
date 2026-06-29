"use client";

import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IDiagram } from "@/interfaces/diagram.interface";
import { isQuestion } from "@/lib/utils";
import { agentService } from "@/services/agent.service";
import { useDiagramStore } from "@/store/diagramStore";
import { useStudioStore } from "@/store/studioStore";

/**
 * Orchestrates the Design Agent. Network calls go through React Query mutations
 * (service layer), while shared busy flags live in the studio store so every
 * panel reflects the same state. Intended to be instantiated once (in Studio).
 */
export function useAgent() {
  const queryClient = useQueryClient();
  const applyAgentResult = useDiagramStore((s) => s.applyAgentResult);
  const { pushMessage, setLoading, setAppBuilding, setAppCode, setAppView, reloadIframe } =
    useStudioStore();

  const talk = useMutation({
    mutationFn: (v: { text: string; diagram: IDiagram | null }) =>
      agentService.talk(v.text, v.diagram),
  });
  const build = useMutation({
    mutationFn: (v: { text: string; diagram: IDiagram | null; history: string[] }) =>
      agentService.build(v.text, v.diagram, v.history),
  });
  const app = useMutation({ mutationFn: (d: IDiagram) => agentService.buildApp(d) });

  const ask = useCallback(
    async (text: string, tag?: string) => {
      const userText = text.trim();
      if (!userText || useStudioStore.getState().loading) return;
      const diagram = useDiagramStore.getState().diagram;
      const messages = useStudioStore.getState().messages;

      pushMessage({ role: "user", text: tag ?? userText });
      setLoading(true);
      try {
        if (isQuestion(userText)) {
          const txt = await talk.mutateAsync({ text: userText, diagram });
          pushMessage({ role: "agent", text: txt });
        } else {
          const history = messages
            .filter((m) => m.role === "user")
            .slice(-4)
            .map((m) => m.text);
          const next = await build.mutateAsync({ text: userText, diagram, history });
          applyAgentResult(next);
          pushMessage({ role: "agent", text: next.summary ?? "Updated the design." });
        }
      } catch (err) {
        pushMessage({
          role: "error",
          text: err instanceof Error ? err.message : "Couldn't process that. Try rephrasing or send it again.",
        });
      } finally {
        setLoading(false);
        queryClient.invalidateQueries({ queryKey: ["credits"] });
      }
    },
    [applyAgentResult, pushMessage, setLoading, talk, build, queryClient]
  );

  const buildApp = useCallback(async () => {
    const diagram = useDiagramStore.getState().diagram;
    if (!diagram?.nodes.length || useStudioStore.getState().appBuilding) return;
    setAppBuilding(true);
    pushMessage({ role: "user", text: "⚡ Build a working app from this architecture" });
    try {
      const html = await app.mutateAsync(diagram);
      setAppCode(html);
      setAppView("preview");
      reloadIframe();
      pushMessage({
        role: "agent",
        text: "Built a runnable prototype — opening it now. It's a self-contained frontend wired to a simulated in-browser backend. Hit Play to reopen, or Rebuild to regenerate.",
      });
    } catch (err) {
      pushMessage({
        role: "error",
        text: err instanceof Error ? err.message : "Couldn't build the app this time. Try again, or refine the architecture first.",
      });
    } finally {
      setAppBuilding(false);
      queryClient.invalidateQueries({ queryKey: ["credits"] });
    }
  }, [app, pushMessage, reloadIframe, setAppBuilding, setAppCode, setAppView, queryClient]);

  return { ask, buildApp };
}

export type AgentApi = ReturnType<typeof useAgent>;
