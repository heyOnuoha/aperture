"use client";

import { FC, useEffect, useRef, useState } from "react";
import { useDiagramStore } from "@/store/diagramStore";
import { useStudioStore } from "@/store/studioStore";
import { ChatMessage } from "./ChatMessage";
import { QuickStarts } from "./QuickStarts";

interface IAgentPanelProps {
  onAsk: (text: string, tag?: string) => void;
}

export const AgentPanel: FC<IAgentPanelProps> = ({ onAsk }) => {
  const messages = useStudioStore((s) => s.messages);
  const loading = useStudioStore((s) => s.loading);
  const appBuilding = useStudioStore((s) => s.appBuilding);
  const suggestions = useDiagramStore((s) => s.diagram?.suggestions);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, appBuilding]);

  const submit = () => {
    if (!input.trim() || loading) return;
    onAsk(input);
    setInput("");
  };

  return (
    <aside className="flex w-80 flex-shrink-0 flex-col border-r border-line bg-surface">
      <div className="px-4 pb-2.5 pt-3.5 font-display text-[13px] font-bold text-ink">✦ Design Agent</div>

      <div ref={scrollRef} className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-2">
        {messages.length === 0 && <QuickStarts onPick={onAsk} />}
        {messages.map((m, i) => <ChatMessage key={i} message={m} />)}
        {(loading || appBuilding) && (
          <div className="max-w-[92%] self-start rounded-[13px] rounded-bl-[4px] border border-line-2 bg-white px-3 py-[9px] text-[13px] text-ink-soft">
            <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">agent</div>
            <span className="mr-1 inline-flex gap-0.5">
              <i className="h-[5px] w-[5px] animate-blink rounded-full bg-accent" />
              <i className="h-[5px] w-[5px] animate-blink rounded-full bg-accent [animation-delay:.2s]" />
              <i className="h-[5px] w-[5px] animate-blink rounded-full bg-accent [animation-delay:.4s]" />
            </span>
            {appBuilding ? "building your app…" : "thinking…"}
          </div>
        )}
      </div>

      {!!suggestions?.length && !loading && (
        <div className="border-t border-line px-4 pb-1.5 pt-3">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">Refine</div>
          {suggestions.slice(0, 3).map((s, i) => (
            <button key={i} onClick={() => onAsk(s)} className="mb-1.5 block w-full rounded-[9px] border border-dashed border-[#cfc6b3] px-2.5 py-[7px] text-left text-xs leading-snug text-accent-ink hover:bg-paper-2">
              ↳ {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2 border-t border-line p-3.5">
        <textarea
          rows={2}
          value={input}
          placeholder="Describe what you're building…"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
          className="flex-1 resize-none rounded-[11px] border border-line-3 bg-white px-2.5 py-2 text-[13.5px] leading-snug text-ink outline-none focus:border-accent"
        />
        <button onClick={submit} disabled={!input.trim() || loading} className="h-[38px] w-[38px] flex-shrink-0 rounded-[11px] bg-accent text-lg text-white disabled:opacity-50">↑</button>
      </div>
    </aside>
  );
};
