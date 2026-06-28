import { FC } from "react";
import { IChatMessage } from "@/interfaces/diagram.interface";
import { cn } from "@/lib/utils";

export const ChatMessage: FC<{ message: IChatMessage }> = ({ message }) => {
  if (message.role === "user")
    return <div className="max-w-[88%] self-end rounded-[13px] rounded-br-[4px] bg-accent px-3 py-[9px] text-[13.5px] leading-snug text-white">{message.text}</div>;

  const isError = message.role === "error";
  return (
    <div className={cn("max-w-[92%] self-start rounded-[13px] rounded-bl-[4px] px-3 py-[9px] text-[13px] leading-relaxed", isError ? "border border-danger-line bg-danger-soft text-danger" : "border border-line-2 bg-white text-ink-soft")}>
      <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">{isError ? "notice" : "agent"}</div>
      {message.text}
    </div>
  );
};
