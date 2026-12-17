"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

// Any page that fails to render. Work saved in this browser is untouched.
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.45px]">Something went wrong on this page</h1>
      <p className="text-[13px] text-muted-foreground">Your changes saved in this browser are safe. Try again, or go back to your pilots.</p>
      <div className="flex gap-2">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Back to your pilots</Link>
        </Button>
      </div>
    </main>
  )
}
