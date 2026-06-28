import { ButtonHTMLAttributes, FC } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "ghost" | "outline" | "danger";

interface IButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-white hover:brightness-110",
  accent: "text-white bg-gradient-to-br from-[#8a5cff] to-[#6a3ad6] hover:brightness-105",
  ghost: "bg-transparent text-ink-soft hover:bg-paper-2",
  outline: "bg-white text-ink border border-line-3 hover:bg-paper-2",
  danger: "bg-danger-soft text-danger border border-danger-line hover:brightness-95",
};

export const Button: FC<IButtonProps> = ({ variant = "outline", className, ...props }) => (
  <button
    className={cn(
      "rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed",
      VARIANTS[variant],
      className
    )}
    {...props}
  />
);
