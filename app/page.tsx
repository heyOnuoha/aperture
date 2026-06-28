import type { Metadata } from "next";
import { LandingPage } from "@/components/features/landing/LandingPage";

export const metadata: Metadata = {
  title: "Aperture — architecture, by conversation",
  description:
    "Describe a system in plain language; the Design Agent lays out the architecture, tracks a live design map, and builds a runnable prototype.",
};

export default function HomePage() {
  return <LandingPage />;
}
