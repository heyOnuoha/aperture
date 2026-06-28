import { FC } from "react";
import { QUICKSTARTS } from "@/lib/constants";

export const QuickStarts: FC<{ onPick: (text: string) => void }> = ({ onPick }) => (
  <div>
    <div className="mb-1.5 font-display text-[15px] font-bold text-ink">Ask, refine, build</div>
    <p className="mb-3.5 text-[13px] leading-relaxed text-[#6a6459]">
      Pick a quick start or tell me what we&apos;re building. When the diagram&apos;s ready, hit <b>Build app</b> to generate a working prototype.
    </p>
    <button onClick={() => onPick("What can you do?")} className="mb-3 inline-flex items-center gap-2 rounded-[10px] bg-ink px-3.5 py-2 text-[13px] font-semibold text-white hover:brightness-110">
      What can you do? →
    </button>
    {QUICKSTARTS.map((q) => (
      <button key={q} onClick={() => onPick(q)} className="mb-2 flex w-full items-center justify-between gap-2.5 rounded-[11px] border border-line bg-white px-3.5 py-2.5 text-left text-[12.5px] leading-snug text-ink-soft hover:bg-paper-2">
        <span>{q}</span>
        <span className="text-accent">→</span>
      </button>
    ))}
  </div>
);
