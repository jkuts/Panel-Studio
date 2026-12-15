"use client"

import { useRef, useState } from "react"
import { Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const READABLE = /\.(txt|md|markdown)$/i

// 02.02a Story · Alternate input: upload a file
export function UploadDialog({ open, onOpenChange, onText }: { open: boolean; onOpenChange: (o: boolean) => void; onText: (text: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [error, setError] = useState("")

  async function take(file: File | undefined) {
    if (!file) return
    // shortcut: only plain text is read in the browser; DOC, DOCX and PDF need a server-side converter (live version)
    if (!READABLE.test(file.name) && !file.type.startsWith("text/")) {
      setError(`${file.name} can't be read in this demo yet. Use a .txt or .md file, or paste the text.`)
      return
    }
    onText(await file.text())
    setError("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setError(""); onOpenChange(o) }}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Upload a file</DialogTitle>
          <DialogDescription>Convert your document to editable text.</DialogDescription>
        </DialogHeader>
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true) }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]) }}
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-border p-5 shadow-card transition-colors",
            over && "border-primary bg-ai-soft"
          )}
        >
          <Upload className="size-5" />
          <p className="text-[13px]">Drag a file here</p>
          <p className="text-[11px] text-muted-foreground">DOC, DOCX, PDF and text files</p>
          <div className="flex gap-2 pt-1.5">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button variant="outline" size="sm" onClick={() => input.current?.click()}>Upload from computer</Button>
          </div>
          <input ref={input} type="file" accept=".txt,.md,.markdown,.doc,.docx,.pdf,text/*" hidden onChange={(e) => take(e.target.files?.[0])} />
        </div>
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      </DialogContent>
    </Dialog>
  )
}
