import { FC, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const base =
  "w-full rounded-lg border border-line-3 bg-white px-2.5 py-2 text-[13px] text-ink outline-none focus:border-accent";

export const Input: FC<InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input className={cn(base, className)} {...props} />
);

export const Textarea: FC<TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...props }) => (
  <textarea className={cn(base, "resize-none leading-snug", className)} {...props} />
);
