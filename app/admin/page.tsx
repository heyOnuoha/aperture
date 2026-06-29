import type { Metadata } from "next";
import { AdminPanel } from "@/components/features/admin/AdminPanel";

export const metadata: Metadata = {
  title: "Admin",
  description: "Manage users and credits.",
};

export default function AdminPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-14 sm:px-8">
      <h1 className="mb-1 font-serif text-3xl font-semibold tracking-tight">Admin</h1>
      <AdminPanel />
    </main>
  );
}
