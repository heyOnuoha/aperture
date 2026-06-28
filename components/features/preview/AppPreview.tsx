"use client";

import { FC } from "react";
import { cn } from "@/lib/utils";
import { useStudioStore } from "@/store/studioStore";

interface IAppPreviewProps {
  onRebuild: () => void;
}

/** Split-view overlay: live sandboxed prototype (Preview) or its source (Code). */
export const AppPreview: FC<IAppPreviewProps> = ({ onRebuild }) => {
  const { appCode, appView, appBuilding, iframeKey, setAppView, reloadIframe } = useStudioStore();
  if (!appView || !appCode) return null;

  const download = () => {
    const url = URL.createObjectURL(new Blob([appCode], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url; a.download = "prototype.html"; a.click();
    URL.revokeObjectURL(url);
  };

  const tabBtn = (v: "preview" | "code", label: string) => (
    <button onClick={() => setAppView(v)} className={cn("rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-semibold", appView === v ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,.08)]" : "text-ink-soft")}>
      {label}
    </button>
  );
  const barBtn = "rounded-lg border border-line-3 bg-white px-2.5 py-[5px] text-xs font-semibold text-ink-soft hover:brightness-95";

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-white">
      <div className="flex flex-shrink-0 items-center justify-between gap-2.5 border-b border-line bg-surface px-3 py-2">
        <div className="flex gap-0.5 rounded-[9px] bg-paper-2 p-[3px]">
          {tabBtn("preview", "▶ Preview")}
          {tabBtn("code", "</> Code")}
        </div>
        <div className="font-mono text-[11.5px] text-faint">Prototype · simulated backend</div>
        <div className="flex gap-1.5">
          <button className={barBtn} title="Reload" onClick={reloadIframe}>↻</button>
          <button className={barBtn} title="Download HTML" onClick={download}>↓</button>
          <button className={cn(barBtn, appBuilding && "opacity-50")} disabled={appBuilding} title="Rebuild" onClick={onRebuild}>⟳ Rebuild</button>
          <button className={barBtn} title="Close" onClick={() => setAppView(null)}>✕</button>
        </div>
      </div>

      {appView === "preview" ? (
        <iframe key={iframeKey} title="prototype" srcDoc={appCode} sandbox="allow-scripts allow-forms allow-modals allow-popups allow-pointer-lock" className="w-full flex-1 border-none bg-white" />
      ) : (
        <div className="flex-1 overflow-auto bg-[#1d1b26]">
          <pre className="m-0 whitespace-pre-wrap break-words p-4 font-mono text-[11.5px] leading-relaxed text-[#e8e3f5]">{appCode}</pre>
        </div>
      )}
    </div>
  );
};
