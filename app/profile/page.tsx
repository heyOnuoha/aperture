import type { Metadata } from "next";
import { ProfileView } from "@/components/features/auth/ProfileView";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Aperture profile and saved designs.",
};

export default function ProfilePage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-14 sm:px-8">
      <ProfileView />
    </main>
  );
}
