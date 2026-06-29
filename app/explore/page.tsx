import type { Metadata } from "next";
import Link from "next/link";
import { ExploreList } from "@/components/features/explore/ExploreList";

export const metadata: Metadata = {
  title: "Explore",
  description: "Browse architecture designs shared by the Aperture community.",
};

export default function ExplorePage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-14 sm:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Explore</h1>
          <p className="mt-1 text-[14px] text-muted">Architecture designs shared by the community.</p>
        </div>
        <Link href="/studio" className="rounded-full bg-ink px-5 py-2.5 text-[13px] font-bold text-paper-2 hover:brightness-110">
          Open Studio
        </Link>
      </div>
      <ExploreList />
    </main>
  );
}
