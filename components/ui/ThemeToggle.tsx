"use client";

import { FC, useEffect, useState } from "react";
import { Theme, THEME_COOKIE } from "@/interfaces/theme.interface";
import { cn } from "@/lib/utils";

/** Persist the choice in a cookie so the server can set `.dark` on first paint
 *  (no flash) — and so we never touch localStorage (per the engineering standard). */
const apply = (t: Theme) => {
  document.documentElement.classList.toggle("dark", t === "dark");
  document.cookie = `${THEME_COOKIE}=${t};path=/;max-age=31536000;samesite=lax`;
};

export const ThemeToggle: FC<{ className?: string }> = ({ className }) => {
  // Start from whatever the server rendered onto <html> to avoid a hydration mismatch.
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    apply(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex h-[30px] w-[30px] items-center justify-center rounded-[9px] border border-line bg-card text-[14px] text-ink-soft transition hover:text-ink",
        className
      )}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
};
