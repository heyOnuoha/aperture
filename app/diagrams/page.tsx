import type { Metadata } from "next";
import Link from "next/link";
import { MyDiagrams } from "@/components/features/diagrams/MyDiagrams";

export const metadata: Metadata = {
  title: "My diagrams",
  description: "Your saved Aperture designs.",
};

export default function DiagramsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-14 sm:px-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">My diagrams</h1>
        <Link href="/studio" className="rounded-full bg-ink px-5 py-2.5 text-[13px] font-bold text-paper-2 hover:brightness-110">
          New design
        </Link>
      </div>
      <MyDiagrams />
    </main>
  );
}
