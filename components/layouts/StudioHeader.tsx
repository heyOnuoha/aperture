"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AuthButton } from "@/components/features/auth/AuthButton";
import { SaveButton } from "@/components/features/diagrams/SaveButton";
import { ShareButton } from "@/components/features/diagrams/ShareButton";
import { CreditsPill } from "@/components/features/diagrams/CreditsPill";
import { DesignTitle } from "@/components/features/diagrams/DesignTitle";
import { OpenDesignsModal } from "@/components/modals/OpenDesignsModal";
import { useDiagramStore } from "@/store/diagramStore";
import { useStudioStore } from "@/store/studioStore";

interface IStudioHeaderProps {
  onBuildApp: () => void;
}

const ShutterMark: FC = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    {[0, 60, 120, 180, 240, 300].map((d) => (
      <path key={d} d="M12 12 L12 2 A10 10 0 0 1 20.66 7 Z" transform={`rotate(${d} 12 12)`} fill="rgb(var(--accent))" opacity={0.45 + (d / 360) * 0.5} />
    ))}
    <circle cx="12" cy="12" r="3" fill="rgb(var(--surface))" />
  </svg>
);

export const StudioHeader: FC<IStudioHeaderProps> = ({ onBuildApp }) => {
  const count = useDiagramStore((s) => s.diagram?.nodes.length ?? 0);
  const { appCode, appBuilding, setAppView } = useStudioStore();
  const [openDesigns, setOpenDesigns] = useState(false);

  return (
    <header className="flex flex-shrink-0 items-center justify-between border-b border-line bg-surface px-[18px] py-[11px]">
      <div className="flex min-w-0 items-center gap-2.5">
        <ShutterMark />
        <div className="font-display text-[17px] font-bold tracking-tight">Aperture</div>
        <Link href="/explore" className="rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-ink-soft hover:text-ink">
          Explore
        </Link>
        <div className="mx-1 h-5 w-px bg-line" />
        <button onClick={() => setOpenDesigns(true)} className="rounded-[9px] px-2.5 py-1.5 text-[12.5px] font-semibold text-ink-soft hover:bg-paper-2 hover:text-ink">
          Open
        </button>
        <DesignTitle />
      </div>

      <div className="flex items-center gap-2">
        {openDesigns && <OpenDesignsModal onClose={() => setOpenDesigns(false)} />}
        <ShareButton />
        <SaveButton />
        <ThemeToggle />
        <button
          onClick={onBuildApp}
          disabled={!count || appBuilding}
          className={cn("rounded-[9px] bg-gradient-to-br from-accent to-accent-ink px-3.5 py-[7px] text-[12.5px] font-bold text-white hover:brightness-105", (!count || appBuilding) && "opacity-50")}
        >
          {appBuilding ? "⚙ Building…" : "⚡ Build app"}
        </button>
        {appCode && (
          <button onClick={() => setAppView("preview")} className="rounded-[9px] border-[1.5px] border-accent bg-card px-3.5 py-[6px] text-[12.5px] font-bold text-ink hover:bg-paper-2">
            ▶ Play
          </button>
        )}
        <span className="rounded-[20px] border border-line bg-card px-2.5 py-[5px] font-mono text-[11px] text-ink-soft">
          <span className="text-accent">✦</span> Sonnet 4.6
        </span>
        <CreditsPill />
        <AuthButton />
      </div>
    </header>
  );
};
