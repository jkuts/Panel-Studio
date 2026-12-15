import Link from "next/link";
import { AiChip, ThemeToggle } from "@/components/ui";

export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "var(--s-7) var(--s-5)", display: "flex", flexDirection: "column", gap: "var(--s-4)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <AiChip>AI prototype · not final art</AiChip>
        <ThemeToggle />
      </div>
      <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 600 }}>Panel Studio</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "var(--text-lg)" }}>
        Prove a webtoon before you commit. Turn a story into a pilot episode, test it with readers, and decide with evidence.
      </p>
      <p>
        <Link href="/episodes/margin-notes-ep01">Margin Notes · Episode 1 (pilot editor)</Link>
      </p>
      <p>
        <Link href="/components">Component reference (M0)</Link>
      </p>
    </main>
  );
}
