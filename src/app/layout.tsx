import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/service-worker-register";

export const metadata: Metadata = {
  title: "PMU Pronostics PRO — Courses, partants & performances",
  description: "Programmes hippiques, fiches chevaux, jockeys, entraîneurs et arrivées vérifiées.",
  applicationName: "PMU Pronostics PRO",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#0c4c3a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="fr"><body><ServiceWorkerRegister />{children}</body></html>;
}
