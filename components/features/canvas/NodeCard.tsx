import { forwardRef, PointerEvent as RPointerEvent } from "react";
import { IDiagramNode } from "@/interfaces/node.interface";
import { NODE_W, styleFor, tagStyle } from "@/lib/constants";

interface INodeCardProps {
  node: IDiagramNode;
  selected: boolean;
  onPointerDown: (e: RPointerEvent<HTMLDivElement>) => void;
  onDoubleClick: (e: RPointerEvent<HTMLDivElement>) => void;
}

/** Presentational node card rendered inside an SVG foreignObject. Auto-heights
 *  via word-wrap; the parent measures its real height for the canvas geometry. */
export const NodeCard = forwardRef<HTMLDivElement, INodeCardProps>(
  ({ node, selected, onPointerDown, onDoubleClick }, ref) => {
    const st = styleFor(node.type);
    return (
      <div
        ref={ref}
        data-node
        onPointerDown={onPointerDown}
        onDoubleClick={onDoubleClick}
        className="cursor-grab touch-none select-none rounded-[17px] border-2 bg-card px-3 py-[11px] font-sans"
        style={{
          width: NODE_W,
          borderColor: selected ? st.c : "rgb(var(--line-3))",
          boxShadow: selected
            ? `0 4px 0 ${st.c}33, 0 6px 18px ${st.c}33`
            : "0 3px 0 rgba(60,50,20,.07), 0 4px 12px rgba(60,50,20,.06)",
        }}
      >
        <div className="flex items-start gap-2.5">
          <div
            className="flex h-[30px] w-[30px] flex-shrink-0 items-center justify-center rounded-[9px] text-[15px]"
            style={{ background: st.chip, color: st.c }}
          >
            {st.glyph}
          </div>
          <div className="line-clamp-2 pt-0.5 font-display text-sm font-semibold leading-tight text-ink">
            {node.label}
          </div>
        </div>

        {node.unconfigured ? (
          <span className="mt-2 inline-block rounded-lg border border-line-3 bg-paper-2 px-2.5 py-[3px] font-mono text-[9.5px] text-faint">
            Unconfigured
          </span>
        ) : (
          <>
            {node.desc && (
              <div className="mt-2 line-clamp-3 text-[11px] leading-snug text-muted">{node.desc}</div>
            )}
            {!!node.tags?.length && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {node.tags.slice(0, 6).map((t, i) => (
                  <span
                    key={i}
                    className="rounded-md px-[7px] py-[2.5px] font-mono text-[9.5px] font-semibold"
                    style={tagStyle(t)}
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  }
);
NodeCard.displayName = "NodeCard";
