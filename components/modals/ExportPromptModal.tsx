"use client";

import { FC, useEffect, useState } from "react";

interface IExportPromptModalProps {
  text: string;
  onClose: () => void;
}

/** Read-only view of the diagram-as-prompt with a copy-to-clipboard action. */
export const ExportPromptModal: FC<IExportPromptModalProps> = ({ text, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — user can still select the text */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <div className="font-display text-[15px] font-bold text-ink">Export to Prompt</div>
            <div className="font-mono text-[11px] text-faint">Paste into any LLM to keep building</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copy}
              className="rounded-[9px] bg-gradient-to-br from-accent to-accent-ink px-3.5 py-2 text-[12.5px] font-bold text-white hover:brightness-110"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
            <button
              onClick={onClose}
              className="h-[34px] w-[34px] rounded-[9px] border border-line bg-card text-ink-soft hover:text-ink"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>
        <pre className="m-0 flex-1 overflow-auto whitespace-pre-wrap break-words bg-paper-2 p-5 font-mono text-[12px] leading-relaxed text-ink-soft">
          {text}
        </pre>
      </div>
    </div>
  );
};
