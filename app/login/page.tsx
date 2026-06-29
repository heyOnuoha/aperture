import type { Metadata } from "next";
import { AuthForm } from "@/components/features/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to save and share your Aperture designs.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper-2 px-5 py-16 text-ink">
      <AuthForm />
    </main>
  );
}
