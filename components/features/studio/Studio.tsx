"use client";

import { FC } from "react";
import { useAgent } from "@/hooks/useAgent";
import { StudioHeader } from "@/components/layouts/StudioHeader";
import { AgentPanel } from "@/components/features/agent/AgentPanel";
import { Canvas } from "@/components/features/canvas/Canvas";
import { AppPreview } from "@/components/features/preview/AppPreview";
import { RightPanel } from "@/components/features/studio/RightPanel";

/** Top-level composition. Instantiates the agent once and wires the three panels. */
export const Studio: FC = () => {
  const { ask, buildApp } = useAgent();

  return (
    <div className="absolute inset-0 flex flex-col bg-paper-2 font-sans text-ink">
      <StudioHeader onBuildApp={buildApp} />
      <div className="flex min-h-0 flex-1">
        <AgentPanel onAsk={ask} />
        <main className="relative min-w-0 flex-1 bg-paper">
          <Canvas onDetailChange={(text, tag) => ask(text, tag)} />
          <AppPreview onRebuild={buildApp} />
        </main>
        <RightPanel />
      </div>
    </div>
  );
};
