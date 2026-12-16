import { notFound } from "next/navigation"
import {
  FilePenLine, Images, LayoutDashboard, MessageSquareText, PanelsLeftBottom, Plus, Signpost, Sparkles, Users, Vote,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { PanelNumber } from "@/components/studio/panel-number"
import { ProposalFrame } from "@/components/studio/proposal-frame"
import { selectableVariants } from "@/components/studio/selectable"
import { StageRailItem } from "@/components/studio/stage-rail-item"
import { StatCard } from "@/components/studio/stat-card"

export const metadata = { title: "Components · Panel Studio" }

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {note && <CardDescription>{note}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">{children}</CardContent>
    </Card>
  )
}

const stages = [
  { icon: LayoutDashboard, label: "Overview", state: "visited" },
  { icon: FilePenLine, label: "Story", state: "visited" },
  { icon: Users, label: "Characters", state: "visited" },
  { icon: Images, label: "Places and props", state: "idle" },
  { icon: PanelsLeftBottom, label: "Panels", state: "active" },
  { icon: MessageSquareText, label: "Lettering", state: "idle" },
  { icon: Vote, label: "Test", state: "idle" },
  { icon: Signpost, label: "Decide", state: "idle" },
] as const

export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound() // developer showcase: local only
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-8">
      <header>
        <h1 className="text-xl tracking-[-0.45px]">Components</h1>
        <p className="text-xs text-muted-foreground">
          Classic theme. Sizes measured on the hi-fi mockups (design/classic-export). Hover the rail for tooltips.
        </p>
      </header>

      <Section title="Buttons" note="Heights 24 / 28 / 32 / 36. Outline uses the border colour; AI tools use the same blue.">
        <Button size="lg"><Plus /> New pilot</Button>
        <Button>Approve script</Button>
        <Button variant="outline">Compare episode styles</Button>
        <Button variant="ai"><Sparkles /> Render again</Button>
        <Button variant="ghost">Show them</Button>
        <Button variant="destructive" size="xs">Delete</Button>
        <Button variant="outline" size="sm">Add panel</Button>
        <Button variant="outline" size="xs">Not needed</Button>
        <Button disabled>Disabled</Button>
        <Button variant="link">Inspect panel 15 →</Button>
      </Section>

      <Section title="Tabs and badges">
        <Tabs defaultValue="render">
          <TabsList>
            <TabsTrigger value="storyboard">Storyboard</TabsTrigger>
            <TabsTrigger value="render">Render</TabsTrigger>
            <TabsTrigger value="inspector">Inspector</TabsTrigger>
          </TabsList>
        </Tabs>
        <Badge variant="secondary">From 2 sentences</Badge>
        <Badge variant="ai">AI proposal · 3 variants</Badge>
        <Badge variant="info">Information</Badge>
        <Badge variant="success">Approved</Badge>
        <Badge variant="warning">Needs review</Badge>
        <Badge variant="destructive">Failed</Badge>
        <Badge variant="disabled">Not used yet</Badge>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>Margin Notes</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Panel 3</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Section>

      <Section title="Form controls">
        <div className="grid w-full grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="title">Working title</Label>
            <Input id="title" defaultValue="Margin Notes" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="why">Why (optional)</Label>
            <Textarea id="why" placeholder="Why (optional)" />
          </div>
          <RadioGroup defaultValue="paste" className="text-xs">
            <label className="flex items-center gap-2.5 rounded-sm border border-border p-2.5">
              <RadioGroupItem value="paste" /> Paste a story or chapter
            </label>
            <label className="flex items-center gap-2.5 rounded-sm border border-border p-2.5">
              <RadioGroupItem value="blank" /> Blank script
            </label>
          </RadioGroup>
          <div className="flex flex-col gap-4 text-xs">
            <label className="flex items-center gap-2"><Checkbox defaultChecked /> Include provenance report</label>
            <div className="flex flex-col gap-1">
              <Label>Follow my sketch</Label>
              <Slider defaultValue={[30]} max={100} />
              <div className="flex justify-between text-[10px] text-muted-foreground"><span>strict</span><span>loose</span></div>
            </div>
            <Progress value={40} />
          </div>
        </div>
      </Section>

      <Section title="Stage rail" note="Idle, visited and active. The More button sits below the rail.">
        <nav aria-label="Stages" className="flex w-[38px] flex-col items-center gap-[3px] rounded-2xl border border-border bg-background p-1">
          {stages.map((s) => <StageRailItem key={s.label} icon={<s.icon />} label={s.label} state={s.state} />)}
        </nav>
      </Section>

      <Section title="Selection and provenance" note="Selected = light blue + blue border. AI proposals keep a dashed outline until accepted.">
        <div className="flex w-56 flex-col gap-1.5">
          {[2, 3, 4].map((n) => (
            <button key={n} className={selectableVariants({ selected: n === 3, className: "flex items-center gap-2.5 p-2" })}>
              <PanelNumber n={n} />
              <span className="flex flex-col">
                <span className="text-xs">Panel {n}</span>
                <span className="text-[10px] text-muted-foreground">{n === 3 ? "3 variants ready" : "In episode"}</span>
              </span>
            </button>
          ))}
        </div>
        {(["proposal", "selected", "accepted"] as const).map((s) => (
          <div key={s} className="flex flex-col gap-1.5">
            <ProposalFrame state={s} className="h-40 w-28" />
            <span className="text-[10px] text-muted-foreground capitalize">{s}</span>
          </div>
        ))}
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-40 w-28 rounded-[4px]" />
          <span className="text-[10px] text-muted-foreground">Rendering</span>
        </div>
      </Section>

      <Section title="Results">
        <StatCard label="Readers" value="12" note="8 on a phone" />
        <StatCard label="Finished" value="67%" note="8 of 12" />
        <StatCard label="Would read episode 2" value="5 of 8" note="4 of 12 readers didn’t answer" />
      </Section>

      <Section title="Dialog">
        <Dialog>
          <DialogTrigger asChild><Button variant="outline">Open “New pilot”</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New pilot</DialogTitle>
              <DialogDescription>A pilot is one test episode. You can change all of this later.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-1">
              <Label htmlFor="d-title">Working title</Label>
              <Input id="d-title" defaultValue="Margin Notes" />
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button>Create pilot</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Section>
    </main>
  )
}
