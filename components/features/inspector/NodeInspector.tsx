"use client";

import { FC, useState } from "react";
import { IDiagramNode } from "@/interfaces/node.interface";
import { styleFor, TYPE_KEYS, TYPE_STYLES, tagStyle } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useDiagramStore } from "@/store/diagramStore";

const Label: FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mb-1.5 mt-3 font-mono text-[10px] uppercase tracking-[0.07em] text-faint first:mt-0">{children}</div>
);

export const NodeInspector: FC<{ node: IDiagramNode }> = ({ node }) => {
  const { updateNode, deleteNode, removeEdge, setSelected } = useDiagramStore();
  const edges = useDiagramStore((s) => s.diagram?.edges ?? []);
  const nodes = useDiagramStore((s) => s.diagram?.nodes ?? []);
  const [tagInput, setTagInput] = useState("");

  const nameOf = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;
  const ins = edges.filter((e) => e.to === node.id);
  const outs = edges.filter((e) => e.from === node.id);
  const field = "w-full rounded-[9px] border border-line-3 bg-white px-2.5 py-2 text-[13px] text-ink outline-none focus:border-accent";

  return (
    <>
      <div className="flex items-center justify-between border-b border-line px-3.5 pb-2.5 pt-3.5">
        <span className="font-display text-sm font-bold">Node settings</span>
        <button onClick={() => setSelected(null)} className="h-[26px] w-[26px] rounded-[7px] bg-paper-2 text-[13px] text-ink-soft hover:brightness-95">✕</button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        <Label>Label</Label>
        <input className={field} value={node.label} onChange={(e) => updateNode(node.id, { label: e.target.value })} />

        <Label>Type</Label>
        <div className="grid grid-cols-2 gap-1.5">
          {TYPE_KEYS.map((t) => {
            const ts = TYPE_STYLES[t];
            const on = node.type === t;
            return (
              <button
                key={t}
                onClick={() => updateNode(node.id, { type: t })}
                className={cn("flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] capitalize", on ? "font-bold" : "border-line bg-white text-ink-soft hover:bg-paper-2")}
                style={on ? { borderColor: ts.c, background: ts.chip, color: ts.c } : undefined}
              >
                <span style={{ color: ts.c }}>{ts.glyph}</span>
                {t}
              </button>
            );
          })}
        </div>

        <Label>Description</Label>
        <textarea className={cn(field, "h-[58px] resize-none")} value={node.desc ?? ""} placeholder="What does this component do?" onChange={(e) => updateNode(node.id, { desc: e.target.value })} />

        <Label>Tags</Label>
        <div className="mb-1.5 flex flex-wrap gap-1.5">
          {(node.tags ?? []).map((t, j) => (
            <span key={j} className="inline-flex items-center gap-1.5 rounded-md px-[7px] py-[2.5px] font-mono text-[9.5px] font-semibold" style={tagStyle(t)}>
              {t}
              <span className="cursor-pointer opacity-70" onClick={() => updateNode(node.id, { tags: (node.tags ?? []).filter((_, k) => k !== j) })}>✕</span>
            </span>
          ))}
        </div>
        <input
          className={field}
          value={tagInput}
          placeholder="Add a tag, press Enter"
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && tagInput.trim()) {
              updateNode(node.id, { tags: [...(node.tags ?? []), tagInput.trim()] });
              setTagInput("");
            }
          }}
        />

        <Label>Connections</Label>
        {ins.length === 0 && outs.length === 0 && <div className="py-1 text-xs leading-snug text-faint">No connections yet. Drag from a port on the canvas.</div>}
        {ins.map((e, j) => (
          <div key={"i" + j} className="flex items-center gap-2 border-b border-[#efe9da] py-1.5">
            <span className="font-bold text-faint">←</span>
            <span className="flex-1 text-[13px] text-ink-soft">{nameOf(e.from)}</span>
            <button onClick={() => removeEdge(e.from, e.to)} className="text-xs text-[#c0b9a8] hover:text-danger">✕</button>
          </div>
        ))}
        {outs.map((e, j) => (
          <div key={"o" + j} className="flex items-center gap-2 border-b border-[#efe9da] py-1.5">
            <span className="font-bold text-accent">→</span>
            <span className="flex-1 text-[13px] text-ink-soft">{nameOf(e.to)}</span>
            <button onClick={() => removeEdge(e.from, e.to)} className="text-xs text-[#c0b9a8] hover:text-danger">✕</button>
          </div>
        ))}

        <button onClick={() => deleteNode(node.id)} className="mt-[18px] w-full rounded-[9px] border border-danger-line bg-danger-soft py-2.5 text-[12.5px] font-semibold text-danger hover:brightness-95">
          Delete node
        </button>
      </div>
    </>
  );
};
