import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Play, CalendarClock, Globe2, ArrowRight, Copy } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Props = { open: boolean; onOpenChange: (o: boolean) => void };

export function PublishDialog({ open, onOpenChange }: Props) {
  const [mode, setMode] = useState<"manual" | "scheduled" | "live" | null>(null);

  const options = [
    {
      id: "manual" as const, icon: Play, title: "Manual Run",
      desc: "Execute this pipeline once on demand.",
      tint: "from-sky-500/15 to-sky-500/5 border-sky-500/30",
    },
    {
      id: "scheduled" as const, icon: CalendarClock, title: "Scheduled Run",
      desc: "Set a recurring schedule (Daily / Weekly).",
      tint: "from-indigo-500/15 to-violet-500/5 border-indigo-500/30",
    },
    {
      id: "live" as const, icon: Globe2, title: "Live API",
      desc: "Generate a REST endpoint for this pipeline.",
      tint: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/30",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setMode(null); }}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Publish pipeline</DialogTitle>
          <DialogDescription>Choose how this pipeline should run in production.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 mt-2">
          {options.map((opt) => {
            const Icon = opt.icon;
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setMode(opt.id)}
                className={`text-left rounded-xl border bg-gradient-to-br ${opt.tint} p-4 flex items-start gap-3 transition-all hover:shadow-sm ${active ? "ring-2 ring-primary" : ""}`}
              >
                <div className="size-10 rounded-lg bg-white/80 border flex items-center justify-center shrink-0">
                  <Icon className="size-5 text-foreground" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{opt.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{opt.desc}</div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground mt-1" />
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {mode && (
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-3 rounded-lg border bg-muted/40 p-3 text-xs"
            >
              {mode === "manual" && <span>Pipeline will execute immediately when triggered from the dashboard.</span>}
              {mode === "scheduled" && (
                <div className="flex items-center gap-2">
                  <span>Run every</span>
                  <select className="rounded border bg-background px-2 py-1"><option>Day</option><option>Week</option><option>Month</option></select>
                  <span>at</span>
                  <input type="time" defaultValue="09:00" className="rounded border bg-background px-2 py-1" />
                </div>
              )}
              {mode === "live" && (
                <div className="flex items-center gap-2">
                  <code className="flex-1 rounded bg-background border px-2 py-1.5 truncate">https://api.insureflow.io/v1/run/clm_a8f3</code>
                  <Button size="sm" variant="outline" className="h-7"><Copy className="size-3.5" /></Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-end gap-2 mt-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button disabled={!mode}>Publish</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
