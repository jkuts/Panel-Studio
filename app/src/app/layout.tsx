import type { Metadata } from "next";
import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google"
import { letteringFontVars } from "@/fonts/lettering";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/shell/providers";
import { TopBar } from "@/components/shell/top-bar";
import { Tour } from "@/components/tour/tour";
import { Suspense } from "react";
import { pilotSummaries } from "@/lib/pilot";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Panel Studio",
  description: "Prototype a webtoon before you commit to making it.",
  openGraph: { title: "Panel Studio", description: "Prototype a webtoon before you commit to making it." },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable, mono.variable, letteringFontVars)}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <TopBar pilots={pilotSummaries()} />
          {children}
          <Suspense>
            <Tour />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
