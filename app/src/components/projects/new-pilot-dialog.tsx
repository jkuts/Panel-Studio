"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { selectableVariants } from "@/components/studio/selectable"

const STARTS = [
  { value: "paste", label: "Paste a story or chapter", hint: "Recommended. The AI can propose a panel breakdown from it." },
  { value: "blank", label: "Blank script", hint: "Write every panel yourself." },
]

// 01.02 Projects · Create a pilot
export function NewPilotDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [title, setTitle] = useState("")
  const [start, setStart] = useState("paste")
  const [submitted, setSubmitted] = useState(false)

  function change(next: boolean) {
    onOpenChange(next)
    if (!next) setSubmitted(false)
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New pilot</DialogTitle>
          <DialogDescription>A pilot is one test episode. You can change all of this later.</DialogDescription>
        </DialogHeader>

        {submitted ? (
          // shortcut: the demo has no storage for new pilots; replace with a real create once pilots are saved (live version)
          <p role="status" className="rounded-sm border border-border bg-muted p-3 text-xs">
            This demo can&apos;t save new pilots yet. Open <strong className="font-semibold">Margin Notes</strong> to see a
            finished pilot.
          </p>
        ) : (
          <form
            id="new-pilot"
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              setSubmitted(true)
            }}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pilot-title">Working title</Label>
              <Input id="pilot-title" required value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pilot-logline">Logline · one sentence</Label>
              <Textarea id="pilot-logline" className="min-h-14" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label id="pilot-format">Format</Label>
              <Tabs defaultValue="strip">
                <TabsList aria-labelledby="pilot-format">
                  <TabsTrigger value="strip">Vertical strip</TabsTrigger>
                  <TabsTrigger value="page" disabled>Page comic (later)</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label id="pilot-start">Start from</Label>
              <RadioGroup value={start} onValueChange={setStart} aria-labelledby="pilot-start" className="gap-1.5">
                {STARTS.map((s) => (
                  <label
                    key={s.value}
                    className={cn(selectableVariants({ selected: start === s.value }), "flex cursor-pointer items-center gap-3 px-4 py-2.5")}
                  >
                    <RadioGroupItem value={s.value} />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-xs">{s.label}</span>
                      <span className="text-[11px] text-muted-foreground">{s.hint}</span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>
          </form>
        )}

        <DialogFooter>
          {submitted ? (
            <Button onClick={() => change(false)}>Close</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => change(false)}>Cancel</Button>
              <Button type="submit" form="new-pilot" disabled={!title.trim()}>Create pilot</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
