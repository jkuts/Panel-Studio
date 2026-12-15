import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

// shortcut: R0 placeholder, replaced by the Projects screen in R4
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-xl font-semibold">Panel Studio</h1>
      <p className="text-sm text-muted-foreground">Rebuild in progress · Classic theme</p>
      <div className="flex gap-2">
        <Button>
          <Plus /> New pilot
        </Button>
        <Button variant="outline">Open Margin Notes</Button>
      </div>
    </main>
  );
}
