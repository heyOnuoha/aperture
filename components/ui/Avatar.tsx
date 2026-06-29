import { FC } from "react";
import { cn } from "@/lib/utils";

const COLORS = ["#14a89a", "#d6469b", "#5b8def", "#e0575a", "#c79a17", "#7c5cff", "#3f9d52", "#d98a1e"];
const hash = (s: string) => Array.from(s).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Generated initial avatar (deterministic color from the name). */
export const Avatar: FC<{ name: string; size?: number; className?: string }> = ({ name, size = 28, className }) => {
  const color = COLORS[hash(name || "?") % COLORS.length];
  const initial = (name.trim()[0] || "?").toUpperCase();
  return (
    <span
      className={cn("inline-flex flex-shrink-0 items-center justify-center rounded-full font-bold text-white", className)}
      style={{ width: size, height: size, background: color, fontSize: Math.round(size * 0.44) }}
    >
      {initial}
    </span>
  );
};
