"use client";

import { FC } from "react";
import { useCredits } from "@/hooks/useCredits";

/** Shows the signed-in user's AI credit balance (hidden when signed out / unset). */
export const CreditsPill: FC = () => {
  const { data } = useCredits();
  if (data == null) return null;
  return (
    <span
      title="AI credits — 1 per prompt, 5 per Build App. Refills daily."
      className={`rounded-[20px] border px-2.5 py-[5px] font-mono text-[11px] ${data <= 0 ? "border-danger-line bg-danger-soft text-danger" : "border-line bg-card text-ink-soft"}`}
    >
      <span className="text-accent">⚡</span> {data}
    </span>
  );
};
