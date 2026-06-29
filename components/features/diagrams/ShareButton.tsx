"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { useUser } from "@/hooks/useUser";
import { useDiagramStore } from "@/store/diagramStore";
import { diagramService } from "@/services/diagram.service";

interface IShareState { shareId: string; isPublic: boolean; isPublished: boolean }

/** Two distinct actions: publish to the Explore feed (view + clone), and a
 *  separate live-collaboration invite link (editable real-time room). */
export const ShareButton: FC = () => {
  const { user } = useUser();
  const hasNodes = useDiagramStore((s) => !!s.diagram?.nodes.length);
  const currentId = useDiagramStore((s) => s.currentId);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [share, setShare] = useState<IShareState | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  if (!hasNodes) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const viewLink = share ? `${origin}/s/${share.shareId}` : "";
  const liveLink = share ? `${origin}/live/${share.shareId}` : "";

  const start = async () => {
    setOpen(true);
    if (!user || !currentId || share) return;
    setBusy(true);
    try {
      const rec = await diagramService.get(currentId);
      setShare({ shareId: rec.shareId, isPublic: rec.isPublic, isPublished: rec.isPublished });
    } finally {
      setBusy(false);
    }
  };

  const patch = async (p: { isPublic?: boolean; isPublished?: boolean }) => {
    if (!currentId) return;
    setBusy(true);
    try {
      const rec = await diagramService.update(currentId, p);
      setShare({ shareId: rec.shareId, isPublic: rec.isPublic, isPublished: rec.isPublished });
    } finally {
      setBusy(false);
    }
  };

  const copy = async (value: string, key: string) => {
    try { await navigator.clipboard.writeText(value); setCopied(key); setTimeout(() => setCopied(null), 1500); } catch { /* ignore */ }
  };

  const Toggle: FC<{ on: boolean; onClick: () => void }> = ({ on, onClick }) => (
    <button onClick={onClick} disabled={busy} className={`relative h-[22px] w-[38px] flex-shrink-0 rounded-full transition ${on ? "bg-accent" : "bg-line-3"}`} aria-pressed={on}>
      <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${on ? "left-[19px]" : "left-[3px]"}`} />
    </button>
  );
  const LinkRow: FC<{ value: string; k: string }> = ({ value, k }) => (
    <div className="mt-2 flex items-center gap-1.5">
      <input readOnly value={value} className="min-w-0 flex-1 rounded-lg border border-line-3 bg-surface px-2.5 py-2 font-mono text-[11px] text-ink-soft" />
      <button onClick={() => copy(value, k)} className="rounded-lg bg-ink px-2.5 py-2 text-[12px] font-bold text-paper-2">{copied === k ? "✓" : "Copy"}</button>
    </div>
  );

  return (
    <div className="relative">
      <button onClick={start} className="rounded-[9px] border border-line bg-card px-3 py-[6px] text-[12.5px] font-bold text-ink hover:bg-paper-2">Share</button>

      {open && (
        <div className="absolute right-0 top-[38px] z-50 w-[340px] rounded-xl border border-line bg-card p-3.5 shadow-[0_8px_28px_rgba(40,30,80,.18)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-[13px] font-bold text-ink">Share design</span>
            <button onClick={() => setOpen(false)} className="text-faint hover:text-ink">✕</button>
          </div>

          {!user ? (
            <p className="text-[13px] leading-snug text-ink-soft"><Link href="/login" className="font-semibold text-accent-ink hover:underline">Sign in</Link> and save your design to share it.</p>
          ) : !currentId ? (
            <p className="text-[13px] leading-snug text-ink-soft">Save this design first (the <b>Save</b> button), then publish or invite collaborators.</p>
          ) : (
            <>
              {/* Publish to Explore */}
              <div className="rounded-lg border border-line bg-surface px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-ink">Publish to Explore</span>
                  <Toggle on={!!share?.isPublished} onClick={() => patch({ isPublished: !share?.isPublished })} />
                </div>
                <p className="mt-0.5 text-[11.5px] text-muted">Listed publicly — anyone can view and clone it.</p>
                {share?.isPublished && <LinkRow value={viewLink} k="view" />}
              </div>

              {/* Live collaboration */}
              <div className="mt-2.5 rounded-lg border border-line bg-surface px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-ink">Live collaboration</span>
                  <Toggle on={!!share?.isPublic} onClick={() => patch({ isPublic: !share?.isPublic })} />
                </div>
                <p className="mt-0.5 text-[11.5px] text-muted">Anyone with the invite link can edit in real time.</p>
                {share?.isPublic && <LinkRow value={liveLink} k="live" />}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
