import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Edge, Node } from "reactflow";
import type { PipelineNodeData } from "./PipelineNode";
import { STAGES, type Stage } from "./stages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  X, Download, FileCode2, FileJson, FileSpreadsheet, Image as ImageIcon,
  Store, BookOpen, GitBranch, Workflow, CheckCircle2, Copy, Share2, Tag,
  ShieldCheck, Sparkles, Code2, Languages, Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Scope =
  | { kind: "node"; node: Node<PipelineNodeData> }
  | { kind: "flow"; stage: Stage; nodes: Node<PipelineNodeData>[]; edges: Edge[] };

type Props = {
  open: boolean;
  onClose: () => void;
  scope: Scope | null;
};

type Tab = "charts" | "code" | "marketplace";
type CodeKind = "jupyter" | "r" | "yaml" | "sql" | "vba" | "json";
type ChartKind = "svg" | "png" | "mermaid" | "drawio" | "lucid";

const CODE_OPTIONS: { id: CodeKind; label: string; ext: string; tone: string }[] = [
  { id: "jupyter", label: "Python Notebook", ext: ".ipynb", tone: "bg-amber-50 text-amber-800 border-amber-200" },
  { id: "r",       label: "R Markdown",      ext: ".Rmd",   tone: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  { id: "yaml",    label: "YAML Pipeline",   ext: ".yaml",  tone: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  { id: "sql",     label: "dbt / SQL",       ext: ".sql",   tone: "bg-sky-50 text-sky-800 border-sky-200" },
  { id: "vba",     label: "Excel VBA",       ext: ".bas",   tone: "bg-rose-50 text-rose-800 border-rose-200" },
  { id: "json",    label: "Flow Manifest",   ext: ".json",  tone: "bg-slate-50 text-slate-800 border-slate-200" },
];

const CHART_OPTIONS: { id: ChartKind; label: string; sub: string }[] = [
  { id: "svg",     label: "Vector SVG",        sub: "Print-ready, editable in Illustrator/Figma" },
  { id: "png",     label: "High-res PNG",      sub: "2400×1600 · for slide decks" },
  { id: "mermaid", label: "Mermaid",           sub: "Embed in Markdown & Notion" },
  { id: "drawio",  label: "draw.io / diagrams.net", sub: "Round-trip editing" },
  { id: "lucid",   label: "Lucidchart",        sub: "Direct paste into Lucid" },
];

export function ExportDialog({ open, onClose, scope }: Props) {
  const [tab, setTab] = useState<Tab>("code");
  const [codeKind, setCodeKind] = useState<CodeKind>("jupyter");
  const [chartKind, setChartKind] = useState<ChartKind>("svg");
  const [listingTitle, setListingTitle] = useState("");
  const [listingDesc, setListingDesc] = useState("");
  const [price, setPrice] = useState("499");
  const [audience, setAudience] = useState<"brokers" | "carriers" | "both">("both");
  const [includeManifesto, setIncludeManifesto] = useState(true);
  const [includeSampleData, setIncludeSampleData] = useState(true);

  const title = scope?.kind === "node" ? scope.node.data.label : scope ? STAGES[scope.stage].label + " Pipeline" : "";
  const subtitle = scope?.kind === "node"
    ? `Single node · ${scope.node.data.kind}`
    : scope?.kind === "flow"
      ? `${scope.nodes.length} nodes · ${scope.edges.length} connections`
      : "";

  const codePreview = useMemo(() => {
    if (!scope) return "";
    return generateCode(codeKind, scope);
  }, [scope, codeKind]);

  const downloadCode = () => {
    const opt = CODE_OPTIONS.find((o) => o.id === codeKind)!;
    const filename = slugify(title) + opt.ext;
    download(filename, codePreview);
    toast.success("Exported", { description: `${opt.label} → ${filename}` });
  };

  const downloadChart = () => {
    const opt = CHART_OPTIONS.find((o) => o.id === chartKind)!;
    toast.success("Diagram exported", { description: `${opt.label} ready for download.` });
  };

  const publishToMarketplace = () => {
    if (!listingTitle.trim()) {
      toast.error("Add a listing title before publishing.");
      return;
    }
    toast.success("Submitted to Marketplace", {
      description: `“${listingTitle}” is in review. Brokers & carriers will see it within 24h.`,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && scope && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="bg-card rounded-2xl shadow-2xl border w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 flex items-start gap-3">
              <div className="size-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white flex items-center justify-center shadow-md">
                <Share2 className="size-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                  {scope.kind === "node" ? "Export node" : "Export pipeline"}
                </div>
                <h2 className="text-base font-semibold truncate">{title}</h2>
                <div className="text-xs text-muted-foreground">{subtitle}</div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="size-8">
                <X className="size-4" />
              </Button>
            </div>

            {/* Tabs */}
            <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="flex-1 flex flex-col min-h-0">
              <div className="px-5 pt-3 border-b">
                <TabsList className="grid grid-cols-3 w-full max-w-md">
                  <TabsTrigger value="charts" className="text-xs gap-1.5">
                    <ImageIcon className="size-3.5" /> Charts
                  </TabsTrigger>
                  <TabsTrigger value="code" className="text-xs gap-1.5">
                    <Code2 className="size-3.5" /> Code
                  </TabsTrigger>
                  <TabsTrigger value="marketplace" className="text-xs gap-1.5">
                    <Store className="size-3.5" /> Marketplace
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* ── CHARTS ── */}
              <TabsContent value="charts" className="flex-1 overflow-y-auto p-5 mt-0">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-5 space-y-2">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Format</Label>
                    {CHART_OPTIONS.map((o) => (
                      <button key={o.id} onClick={() => setChartKind(o.id)}
                        className={cn("w-full text-left p-3 rounded-lg border transition-all",
                          chartKind === o.id ? "border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40 ring-1 ring-indigo-300" : "hover:bg-muted/40")}
                      >
                        <div className="text-sm font-medium flex items-center gap-1.5">
                          {o.label}
                          {chartKind === o.id && <CheckCircle2 className="size-3.5 text-indigo-600" />}
                        </div>
                        <div className="text-[11px] text-muted-foreground">{o.sub}</div>
                      </button>
                    ))}
                  </div>

                  <div className="col-span-7 space-y-3">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Preview</Label>
                    <div className="rounded-xl border bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 aspect-[4/3] flex items-center justify-center overflow-hidden">
                      <DiagramPreview scope={scope} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <ToggleRow icon={Tag}    label="Include node labels"   defaultOn />
                      <ToggleRow icon={Layers} label="Group by stage"        defaultOn />
                      <ToggleRow icon={ShieldCheck} label="Show data lineage" defaultOn />
                      <ToggleRow icon={Sparkles} label="Brand watermark"     />
                    </div>
                    <Button onClick={downloadChart} className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 hover:opacity-90">
                      <Download className="size-4 mr-1.5" /> Download diagram
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* ── CODE ── */}
              <TabsContent value="code" className="flex-1 overflow-y-auto p-5 mt-0">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-4 space-y-2">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Target</Label>
                    {CODE_OPTIONS.map((o) => (
                      <button key={o.id} onClick={() => setCodeKind(o.id)}
                        className={cn("w-full text-left p-2.5 rounded-lg border transition-all flex items-center gap-2",
                          codeKind === o.id ? "border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/40 ring-1 ring-emerald-300" : "hover:bg-muted/40")}
                      >
                        <span className={cn("size-7 rounded-md border flex items-center justify-center shrink-0", o.tone)}>
                          {o.id === "jupyter" ? <FileCode2 className="size-3.5" />
                            : o.id === "yaml" ? <Workflow className="size-3.5" />
                            : o.id === "sql" ? <FileSpreadsheet className="size-3.5" />
                            : o.id === "json" ? <FileJson className="size-3.5" />
                            : <Languages className="size-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-medium truncate">{o.label}</div>
                          <div className="text-[10.5px] text-muted-foreground">{o.ext}</div>
                        </div>
                        {codeKind === o.id && <CheckCircle2 className="size-3.5 text-emerald-600 ml-auto" />}
                      </button>
                    ))}
                  </div>

                  <div className="col-span-8 space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Generated</Label>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(codePreview); toast.success("Copied"); }}>
                          <Copy className="size-3.5 mr-1" /> Copy
                        </Button>
                        <Button size="sm" onClick={downloadCode} className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90">
                          <Download className="size-3.5 mr-1" /> Download
                        </Button>
                      </div>
                    </div>
                    <pre className="rounded-lg bg-slate-950 text-slate-100 p-3 text-[11px] font-mono overflow-auto h-[340px] leading-relaxed">
{codePreview}
                    </pre>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <label className="flex items-center gap-2 p-2 rounded-md border">
                        <Switch checked={includeManifesto} onCheckedChange={setIncludeManifesto} />
                        <BookOpen className="size-3.5 text-muted-foreground" />
                        Include Logic Manifesto
                      </label>
                      <label className="flex items-center gap-2 p-2 rounded-md border">
                        <Switch checked={includeSampleData} onCheckedChange={setIncludeSampleData} />
                        <FileSpreadsheet className="size-3.5 text-muted-foreground" />
                        Bundle sample dataset
                      </label>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ── MARKETPLACE ── */}
              <TabsContent value="marketplace" className="flex-1 overflow-y-auto p-5 mt-0">
                <div className="grid grid-cols-12 gap-5">
                  <div className="col-span-7 space-y-3">
                    <div className="rounded-xl border bg-gradient-to-br from-amber-50 to-rose-50 dark:from-amber-950/30 dark:to-rose-950/30 p-3">
                      <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                        <Store className="size-4" />
                        <div className="text-xs font-semibold uppercase tracking-wider">Influxus Marketplace</div>
                      </div>
                      <p className="text-[12px] text-amber-900/80 dark:text-amber-200/80 mt-1 leading-relaxed">
                        List your {scope.kind === "node" ? "node" : "pipeline"} so brokers, MGAs and carriers can subscribe — usage-based or flat-fee.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs">Listing title</Label>
                      <Input placeholder="e.g. Florida Hurricane Pricing v3" value={listingTitle} onChange={(e) => setListingTitle(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Short description</Label>
                      <Textarea rows={3} placeholder="Who is this for, what does it price, what data does it expect?" value={listingDesc} onChange={(e) => setListingDesc(e.target.value)} />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Price (USD / month)</Label>
                        <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Audience</Label>
                        <div className="inline-flex rounded-md border p-0.5 w-full">
                          {(["brokers", "carriers", "both"] as const).map((a) => (
                            <button key={a} onClick={() => setAudience(a)}
                              className={cn("flex-1 text-[11px] capitalize px-2 py-1 rounded",
                                audience === a ? "bg-gradient-to-r from-indigo-500 to-emerald-500 text-white" : "text-muted-foreground")}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button onClick={publishToMarketplace} className="w-full bg-gradient-to-r from-amber-500 to-rose-500 hover:opacity-90">
                      <Store className="size-4 mr-1.5" /> Publish to Marketplace
                    </Button>
                  </div>

                  <div className="col-span-5 space-y-3">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Listing preview</Label>
                    <div className="rounded-xl border bg-card p-3 shadow-sm">
                      <div className="aspect-video rounded-lg bg-gradient-to-br from-indigo-100 via-violet-100 to-emerald-100 dark:from-indigo-900/40 dark:via-violet-900/40 dark:to-emerald-900/40 flex items-center justify-center mb-3">
                        <DiagramPreview scope={scope} mini />
                      </div>
                      <div className="text-sm font-semibold truncate">{listingTitle || title}</div>
                      <div className="text-[11px] text-muted-foreground line-clamp-2">
                        {listingDesc || "Production-ready insurance logic, packaged for instant install."}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200">
                          ${price}/mo
                        </span>
                        <span className="text-muted-foreground capitalize flex items-center gap-1"><GitBranch className="size-3" /> v1.0 · {audience}</span>
                      </div>
                    </div>
                    <div className="rounded-lg border bg-muted/30 p-3 text-[11px] text-muted-foreground space-y-1">
                      <div className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-emerald-600" /> SOC2 sandbox runs every install</div>
                      <div className="flex items-center gap-1.5"><BookOpen className="size-3.5 text-indigo-600" /> Auto-generated docs + manifesto</div>
                      <div className="flex items-center gap-1.5"><Coins className="size-3.5 text-amber-600" /> 80/20 revenue share to publisher</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ToggleRow({ icon: Icon, label, defaultOn }: { icon: any; label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <label className="flex items-center gap-2 p-2 rounded-md border text-[11px]">
      <Switch checked={on} onCheckedChange={setOn} />
      <Icon className="size-3.5 text-muted-foreground" />
      {label}
    </label>
  );
}

function Coins({ className }: { className?: string }) {
  return <span className={className}>🪙</span>;
}

function DiagramPreview({ scope, mini }: { scope: Scope; mini?: boolean }) {
  const nodes = scope.kind === "flow" ? scope.nodes : [scope.node];
  const edges = scope.kind === "flow" ? scope.edges : [];
  if (!nodes.length) return null;
  const xs = nodes.map((n) => n.position.x);
  const ys = nodes.map((n) => n.position.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = Math.max(maxX - minX + 240, 400);
  const h = Math.max(maxY - minY + 120, 200);
  return (
    <svg viewBox={`${minX - 20} ${minY - 20} ${w} ${h}`} className={cn("w-full h-full", mini && "opacity-90")}>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="hsl(var(--muted-foreground))" />
        </marker>
      </defs>
      {edges.map((e) => {
        const s = nodes.find((n) => n.id === e.source);
        const t = nodes.find((n) => n.id === e.target);
        if (!s || !t) return null;
        const x1 = s.position.x + 180, y1 = s.position.y + 30;
        const x2 = t.position.x, y2 = t.position.y + 30;
        const mx = (x1 + x2) / 2;
        return (
          <path key={e.id} d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
            stroke="hsl(var(--muted-foreground))" strokeWidth="1.4" fill="none" markerEnd="url(#arr)" />
        );
      })}
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.position.x}, ${n.position.y})`}>
          <rect width="180" height="60" rx="10"
            fill="white" stroke="hsl(var(--border))" strokeWidth="1.4"
            style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.08))" }} />
          <rect width="6" height="60" rx="3" fill={kindColor(n.data.kind)} />
          <text x="18" y="26" fontSize="11" fontWeight="600" fill="#0f172a">
            {truncate(n.data.label, 22)}
          </text>
          <text x="18" y="44" fontSize="9" fill="#64748b">{n.data.kind}</text>
        </g>
      ))}
    </svg>
  );
}

function kindColor(k: string) {
  if (k.includes("model")) return "#a855f7";
  if (k.includes("logic")) return "#6366f1";
  if (k === "dashboard" || k === "visualization") return "#10b981";
  if (k === "code-node") return "#f59e0b";
  if (k === "data-platform" || k === "database") return "#0ea5e9";
  return "#64748b";
}

// ───────────────────────────── codegen ─────────────────────────────

function generateCode(kind: CodeKind, scope: Scope): string {
  const isFlow = scope.kind === "flow";
  const nodes = isFlow ? scope.nodes : [scope.node];
  const edges = isFlow ? scope.edges : [];
  const stage = isFlow ? scope.stage : "node";
  const name = isFlow ? `${STAGES[scope.stage].label} Pipeline` : scope.node.data.label;

  if (kind === "jupyter") return jupyter(name, nodes, edges, stage);
  if (kind === "r")       return rmd(name, nodes);
  if (kind === "yaml")    return yaml(name, nodes, edges, stage);
  if (kind === "sql")     return sql(name, nodes);
  if (kind === "vba")     return vba(name, nodes);
  return JSON.stringify({ name, stage, nodes: nodes.map(serializeNode), edges }, null, 2);
}

function serializeNode(n: Node<PipelineNodeData>) {
  return { id: n.id, label: n.data.label, kind: n.data.kind, config: n.data.config ?? {} };
}

function jupyter(name: string, nodes: Node<PipelineNodeData>[], edges: Edge[], stage: string) {
  const cells: any[] = [
    md(`# ${name}\n\nAuto-generated from Influxus · Stage: **${stage}** · ${nodes.length} nodes · ${edges.length} edges.\n\nEvery cell maps 1:1 to a canvas node so it can be re-imported.`),
    code([
      "# Influxus runtime",
      "import pandas as pd, numpy as np",
      "from influxus.runtime import Flow, Node",
      "",
      `flow = Flow(name=${JSON.stringify(name)}, stage=${JSON.stringify(stage)})`,
    ]),
  ];
  for (const n of nodes) {
    cells.push(md(`## ${n.data.label}\n\n\`${n.data.kind}\``));
    cells.push(code(nodeToPython(n).split("\n")));
  }
  cells.push(md("## Wiring\n\nNode-to-node edges as emitted by the canvas."));
  cells.push(code([
    `edges = ${JSON.stringify(edges.map((e) => [e.source, e.target]))}`,
    "for src, dst in edges:",
    "    flow.connect(src, dst)",
    "",
    "if __name__ == '__main__':",
    "    flow.run()",
  ]));
  return JSON.stringify({
    cells, metadata: { kernelspec: { name: "python3", display_name: "Python 3" } },
    nbformat: 4, nbformat_minor: 5,
  }, null, 1);
}

function md(src: string) { return { cell_type: "markdown", metadata: {}, source: src.split("\n").map((l) => l + "\n") }; }
function code(lines: string[]) { return { cell_type: "code", metadata: {}, execution_count: null, outputs: [], source: lines.map((l, i) => (i === lines.length - 1 ? l : l + "\n")) }; }

function nodeToPython(n: Node<PipelineNodeData>): string {
  const c = n.data.config ?? {};
  switch (n.data.kind) {
    case "file-upload":
      return `# ${n.data.label}\ndf_${slug(n.id)} = pd.read_csv(${JSON.stringify(c.fileName ?? "input.csv")})`;
    case "api-connector":
      return `import requests\nresp = requests.${(c.method ?? "GET").toLowerCase()}(${JSON.stringify(c.url ?? "")})\ndf_${slug(n.id)} = pd.json_normalize(resp.json())`;
    case "data-platform":
      return `# ${c.platform ?? "Snowflake"} connector\nfrom influxus.connectors import ${(c.platform ?? "Snowflake").toString().toLowerCase()}\ndf_${slug(n.id)} = ${(c.platform ?? "Snowflake").toString().toLowerCase()}.query(${JSON.stringify(c.query ?? "SELECT 1")})`;
    case "llm-cleaner":
      return `from influxus.ai import clean\ndf_${slug(n.id)} = clean(prev_df, prompt=${JSON.stringify(c.prompt ?? "")})`;
    case "excel-parser":
      return `df_${slug(n.id)} = pd.read_excel(${JSON.stringify(c.excelName ?? "input.xlsx")}, sheet_name=${JSON.stringify(c.sheet ?? 0)})`;
    case "code-node":
      return (c.code as string) ?? "def step(df):\n    return df";
    case "model-node":
      return `# ${c.modelKind ?? "Model"} · ${c.provider ?? ""}\nfrom influxus.models import infer\npredictions = infer(provider=${JSON.stringify(c.provider ?? "")}, model=${JSON.stringify(c.modelName ?? "")}, input_col=${JSON.stringify(c.inputColumn ?? "")})`;
    case "logic-synthesis":
      return (c.manifesto?.code as string) ?? `# Logic synthesis (${c.synthMode ?? "pure"})\ndef price(df):\n    return df.assign(premium=df.get('base_premium', 0) * 1.05)`;
    case "risk-api":
      return `from influxus.cat import score\ndf_${slug(n.id)} = score(provider=${JSON.stringify(c.provider ?? "AIR Worldwide")}, peril=${JSON.stringify(c.peril ?? "US Hurricane")})`;
    case "concentration-guardrail":
      return `from influxus.guardrails import enforce\nenforce(rule=${JSON.stringify(c.rule ?? "")}, on_breach=${JSON.stringify(c.onBreach ?? "Flag")})`;
    case "database":
      return `from influxus.io import write_${(c.dbType ?? "postgres").toString().toLowerCase()}\nwrite_${(c.dbType ?? "postgres").toString().toLowerCase()}(prev_df, table=${JSON.stringify(c.table ?? "policies")})`;
    case "api-output":
      return `from influxus.io import publish_api\npublish_api(prev_df, endpoint=${JSON.stringify(c.endpoint ?? "/api/output")}, auth=${JSON.stringify(c.auth ?? "Bearer Token")})`;
    case "dashboard":
    case "visualization":
      return `from influxus.viz import render\nrender(prev_df, target=${JSON.stringify(c.target ?? "Power BI")}, title=${JSON.stringify(c.title ?? n.data.label)})`;
    default:
      return `# ${n.data.kind}\npass`;
  }
}

function rmd(name: string, nodes: Node<PipelineNodeData>[]) {
  const blocks = nodes.map((n) => `## ${n.data.label}\n\n\`\`\`{r ${slug(n.id)}}\n# ${n.data.kind}\n${rNode(n)}\n\`\`\``).join("\n\n");
  return `---\ntitle: "${name}"\noutput: html_notebook\n---\n\n${blocks}\n`;
}

function rNode(n: Node<PipelineNodeData>) {
  const c = n.data.config ?? {};
  switch (n.data.kind) {
    case "file-upload": return `df <- readr::read_csv("${c.fileName ?? "input.csv"}")`;
    case "data-platform": return `df <- DBI::dbGetQuery(con, "${(c.query ?? "SELECT 1").replace(/"/g, '\\"')}")`;
    case "logic-synthesis": return `df$premium <- df$base_premium * 1.05`;
    case "risk-api": return `df <- influxus::cat_score(provider = "${c.provider ?? "AIR"}", peril = "${c.peril ?? ""}")`;
    default: return `# ${n.data.kind} step`;
  }
}

function yaml(name: string, nodes: Node<PipelineNodeData>[], edges: Edge[], stage: string) {
  const ns = nodes.map((n) => {
    const cfg = Object.entries(n.data.config ?? {})
      .filter(([, v]) => typeof v !== "object" || v === null)
      .map(([k, v]) => `      ${k}: ${JSON.stringify(v)}`).join("\n");
    return `  - id: ${n.id}\n    label: ${JSON.stringify(n.data.label)}\n    kind: ${n.data.kind}\n    config:\n${cfg || "      {}"}`;
  }).join("\n");
  const es = edges.map((e) => `  - [${e.source}, ${e.target}]`).join("\n");
  return `# Influxus pipeline manifest\nname: ${JSON.stringify(name)}\nstage: ${stage}\nversion: 1\nruntime: python-3.11\nnodes:\n${ns}\nedges:\n${es || "  []"}\n`;
}

function sql(name: string, nodes: Node<PipelineNodeData>[]) {
  const ctes = nodes.map((n, i) => {
    const c = n.data.config ?? {};
    const src = n.data.kind === "data-platform" ? (c.query ?? `SELECT * FROM ${c.object ?? "raw"}`)
              : n.data.kind === "file-upload"  ? `SELECT * FROM read_csv('${c.fileName ?? "input.csv"}')`
              : `SELECT * FROM ${slug(nodes[i - 1]?.id ?? "raw")}`;
    return `${i === 0 ? "WITH " : ", "}${slug(n.id)} AS (\n  -- ${n.data.label} · ${n.data.kind}\n  ${src.toString().replace(/\n/g, "\n  ")}\n)`;
  }).join("\n");
  return `-- ${name}\n${ctes}\nSELECT * FROM ${slug(nodes[nodes.length - 1].id)};\n`;
}

function vba(name: string, nodes: Node<PipelineNodeData>[]) {
  const subs = nodes.map((n) =>
    `Public Sub ${pascal(n.data.label)}()\n    ' Kind: ${n.data.kind}\n    Debug.Print "${n.data.label}"\nEnd Sub`).join("\n\n");
  return `Attribute VB_Name = "${pascal(name)}"\n' Auto-generated by Influxus\n\nPublic Sub Run${pascal(name)}()\n${nodes.map((n) => `    Call ${pascal(n.data.label)}`).join("\n")}\nEnd Sub\n\n${subs}\n`;
}

function slugify(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "export"; }
function slug(s: string) { return (s || "x").replace(/[^a-zA-Z0-9_]/g, "_"); }
function pascal(s: string) { return s.replace(/[^a-zA-Z0-9 ]/g, " ").split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("") || "Node"; }
function truncate(s: string, n: number) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
}
