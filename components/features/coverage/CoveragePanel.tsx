"use client";

import { FC, useState } from "react";
import { CoverageView } from "@/interfaces/common.interface";
import { COVERAGE, COVERAGE_VIEWS, MAP_KEYS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useDiagramStore } from "@/store/diagramStore";

export const CoveragePanel: FC = () => {
  const designMap = useDiagramStore((s) => s.diagram?.designMap);
  const [view, setView] = useState<CoverageView>("Maturity");
  const covered = COVERAGE.filter((c) => designMap?.[c.key]).length;

  return (
    <>
      <div className="flex items-start justify-between px-3.5 pb-2 pt-3.5">
        <div>
          <div className="font-display text-sm font-bold">Architecture coverage</div>
          <div className="mt-0.5 font-mono text-[11px] text-faint">{covered} of {COVERAGE.length} covered</div>
        </div>
        <SegmentedControl options={COVERAGE_VIEWS} value={view} onChange={setView} size="sm" />
      </div>

      <div className="flex gap-1.5 overflow-x-auto border-b border-line px-3.5 pb-3">
        {COVERAGE.map((c, i) => {
          const on = !!designMap?.[c.key];
          return (
            <span
              key={c.key}
              title={designMap?.[c.key] || "Not yet covered"}
              className={cn("inline-flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium", on ? "border-[#cdbff5] bg-[#f4f0ff] text-[#5b3fd0]" : "border-line bg-white text-muted")}
            >
              <span>{c.icon}</span>
              {c.label}
              {view === "Maturity" ? (on ? <span className="text-accent">✓</span> : null) : <span className="font-mono text-[9px] text-[#b3ada0]">{i + 1}</span>}
            </span>
          );
        })}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-3.5">
        {!designMap && <div className="p-0.5 text-[13px] leading-relaxed text-faint">As the agent designs, it tracks the system across these dimensions here. Click any node to edit its settings.</div>}
        {designMap &&
          MAP_KEYS.map(([k, label], i) => (
            <div key={k} className="animate-rise rounded-xl border border-line-2 bg-white px-3.5 py-[11px]">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.07em] text-faint">{String(i + 1).padStart(2, "0")} · {label}</div>
              <div className="text-[13px] leading-snug text-ink-soft">{designMap[k] || "—"}</div>
            </div>
          ))}
      </div>
    </>
  );
};
