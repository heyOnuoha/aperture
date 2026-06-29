"use client";

import { FC, useState } from "react";
import { useAgent } from "@/hooks/useAgent";
import { diagramToPrompt } from "@/lib/exportPrompt";
import { StudioHeader } from "@/components/layouts/StudioHeader";
import { AgentPanel } from "@/components/features/agent/AgentPanel";
import { Canvas } from "@/components/features/canvas/Canvas";
import { AppPreview } from "@/components/features/preview/AppPreview";
import { CollabLayer } from "@/components/features/studio/CollabLayer";
import { RightPanel } from "@/components/features/studio/RightPanel";
import { ExportPromptModal } from "@/components/modals/ExportPromptModal";
import { useDiagramStore } from "@/store/diagramStore";

/** Top-level composition. Instantiates the agent once and wires the three panels. */
export const Studio: FC = () => {
  const { ask, buildApp } = useAgent();
  const [promptText, setPromptText] = useState<string | null>(null);

  const exportPrompt = () =>
    setPromptText(diagramToPrompt(useDiagramStore.getState().diagram));

  return (
    <div className="absolute inset-0 flex flex-col bg-paper-2 font-sans text-ink">
      <StudioHeader onBuildApp={buildApp} />
      <div className="flex min-h-0 flex-1">
        <AgentPanel onAsk={ask} />
        <main className="relative min-w-0 flex-1 bg-paper">
          <Canvas onDetailChange={(text, tag) => ask(text, tag)} onExportPrompt={exportPrompt} />
          <CollabLayer />
          <AppPreview onRebuild={buildApp} />
        </main>
        <RightPanel />
      </div>
      {promptText !== null && (
        <ExportPromptModal text={promptText} onClose={() => setPromptText(null)} />
      )}
    </div>
  );
};
