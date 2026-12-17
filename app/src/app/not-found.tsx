import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.45px]">This pilot or page doesn&apos;t exist</h1>
      <p className="text-[13px] text-muted-foreground">The link may be old, or the pilot was removed.</p>
      <Button asChild size="lg">
        <Link href="/">Back to your pilots</Link>
      </Button>
    </main>
  )
}
