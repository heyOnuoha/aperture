import type { Metadata } from "next";
import { Studio } from "@/components/features/studio/Studio";

export const metadata: Metadata = {
  title: "Studio",
  description: "Design architecture diagrams with an AI agent, then build a runnable prototype.",
};

export default function StudioPage() {
  return <Studio />;
}
