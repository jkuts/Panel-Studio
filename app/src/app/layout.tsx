import type { Metadata } from "next";
import "./globals.css";
// Pretendard: one family for English and Korean UI text, self-hosted; the dynamic subset loads only the glyph ranges a page uses.
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { letteringFontVars } from "@/fonts/lettering";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/shell/providers";
import { TopBar } from "@/components/shell/top-bar";
import { Tour } from "@/components/tour/tour";
import { Suspense } from "react";
import { pilotSummaries } from "@/lib/pilot";


export const metadata: Metadata = {
  title: "Panel Studio",
  description: "Prototype a webtoon before you commit to making it.",
  openGraph: { title: "Panel Studio", description: "Prototype a webtoon before you commit to making it." },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("font-sans", letteringFontVars)}>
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
