import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, de-duplicating Tailwind utilities. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Heuristic: is the user asking a question (talk) vs. issuing a build instruction? */
export function isQuestion(text: string): boolean {
  const t = text.trim();
  return (
    /\?\s*$/.test(t) ||
    /^(what|how|why|when|who|which|explain|walk|describe|tell me|can you|could you|is |are |do |does |should )/i.test(t)
  );
}
