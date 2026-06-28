import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Fraunces, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { THEME_COOKIE } from "@/interfaces/theme.interface";
import { QueryProvider } from "@/providers/QueryProvider";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });
const serif = Fraunces({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: {
    default: "Aperture — architecture, by conversation",
    template: "%s | Aperture",
  },
  description: "Describe a system in plain language; the Design Agent lays out the architecture, tracks a live design map, and builds a runnable prototype.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const dark = cookies().get(THEME_COOKIE)?.value === "dark" ? "dark" : "";
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${serif.variable} ${mono.variable} ${dark}`}>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
