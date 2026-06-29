"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useUser } from "@/hooks/useUser";
import { useDiagramStore } from "@/store/diagramStore";
import { diagramService } from "@/services/diagram.service";

/** Share control. Always visible when there's a diagram; guides the user to sign
 *  in / save first, then offers the public toggle + share link / embed snippet. */
export const ShareButton: FC = () => {
  const { user } = useUser();
  const hasNodes = useDiagramStore((s) => !!s.diagram?.nodes.length);
  const currentId = useDiagramStore((s) => s.currentId);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [share, setShare] = useState<{ shareId: string; isPublic: boolean } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  if (!hasNodes) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = share ? `${origin}/s/${share.shareId}` : "";
  const embed = share ? `<iframe src="${origin}/embed/${share.shareId}" width="800" height="520" style="border:0;border-radius:12px"></iframe>` : "";

  const start = async () => {
    setOpen(true);
    if (!user || !currentId || share) return;
    setBusy(true);
    try {
      const rec = await diagramService.get(currentId);
      setShare({ shareId: rec.shareId, isPublic: rec.isPublic });
    } finally {
      setBusy(false);
    }
  };

  const togglePublic = async () => {
    if (!currentId || !share) return;
    setBusy(true);
    try {
      const rec = await diagramService.update(currentId, { isPublic: !share.isPublic });
      setShare({ shareId: rec.shareId, isPublic: rec.isPublic });
    } finally {
      setBusy(false);
    }
  };

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch { /* ignore */ }
  };

  return (
    <div className="relative">
      <button onClick={start} className="rounded-[9px] border border-line bg-card px-3 py-[6px] text-[12.5px] font-bold text-ink hover:bg-paper-2">
        Share
      </button>

      {open && (
        <div className="absolute right-0 top-[38px] z-50 w-80 rounded-xl border border-line bg-card p-3.5 shadow-[0_8px_28px_rgba(40,30,80,.18)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-[13px] font-bold text-ink">Share design</span>
            <button onClick={() => setOpen(false)} className="text-faint hover:text-ink">✕</button>
          </div>

          {!user ? (
            <p className="text-[13px] leading-snug text-ink-soft">
              <Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> and save your design to get a shareable link.
            </p>
          ) : !currentId ? (
            <p className="text-[13px] leading-snug text-ink-soft">Save this design first (the <b>Save</b> button) — then you can publish a public link and embed.</p>
          ) : (
            <>
              <label className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2.5">
                <span className="text-[13px] text-ink-soft">Anyone with the link can view &amp; edit live</span>
                <button onClick={togglePublic} disabled={busy} className={`relative h-[22px] w-[38px] rounded-full transition ${share?.isPublic ? "bg-accent" : "bg-line-3"}`} aria-pressed={share?.isPublic ?? false}>
                  <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${share?.isPublic ? "left-[19px]" : "left-[3px]"}`} />
                </button>
              </label>

              {share?.isPublic && (
                <div className="mt-3 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5">
                    <input readOnly value={link} className="min-w-0 flex-1 rounded-lg border border-line-3 bg-surface px-2.5 py-2 font-mono text-[11px] text-ink-soft" />
                    <button onClick={() => copy(link, "link")} className="rounded-lg bg-ink px-2.5 py-2 text-[12px] font-bold text-paper-2">{copied === "link" ? "✓" : "Copy"}</button>
                  </div>
                  <button onClick={() => copy(embed, "embed")} className="self-start text-[12px] font-semibold text-accent-ink hover:underline">
                    {copied === "embed" ? "Embed copied ✓" : "Copy embed snippet"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
