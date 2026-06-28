import { FC } from "react";
import { cn } from "@/lib/utils";

interface ISegmentedControlProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  className,
}: ISegmentedControlProps<T>): ReturnType<FC> {
  return (
    <div className={cn("flex gap-0.5 rounded-lg bg-paper-2 p-0.5", className)}>
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={cn(
            "rounded-md font-semibold transition",
            size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-4 py-1.5 text-[13px]",
            value === opt ? "bg-ink text-white" : "bg-transparent text-muted hover:text-ink"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
