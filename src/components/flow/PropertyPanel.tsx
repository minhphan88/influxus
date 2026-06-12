import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import type { Node } from "reactflow";
import type { PipelineNodeData } from "./PipelineNode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Upload, X, Sparkles, Code2, FileSpreadsheet, Send, Wand2, FileText,
  Shield, Cloud, Map as MapIcon, Eye, Download, BookOpen, Snowflake,
  ArrowRightLeft, ArrowDownToLine, ArrowUpFromLine, Play, Database, Wand,
  BarChart3, LayoutDashboard, Brain, ScanLine, Package, Coins, Cpu,
} from "lucide-react";
import { LogicSynthesisEditor } from "./LogicSynthesisEditor";
import { CodeEditor } from "./CodeEditor";
import type { Mode } from "./stages";

type Props = {
  node: Node<PipelineNodeData> | null;
  mode: Mode;
  onClose: () => void;
  onChange: (id: string, patch: Partial<PipelineNodeData>) => void;
  onExport?: (id: string) => void;
};

export function PropertyPanel({ node, mode, onClose, onChange, onExport }: Props) {
  return (
    <AnimatePresence mode="wait">
      {node && (
        <motion.aside
          key={node.id}
          initial={{ x: 360, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 360, opacity: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 30 }}
          className="w-[380px] shrink-0 border-l bg-sidebar h-full flex flex-col"
        >
          <div className="px-4 py-3 border-b flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                {mode === "architect" ? (
                  <><Code2 className="size-3" /> Architect</>
                ) : (
                  <><Sparkles className="size-3" /> Workflow</>
                )}
              </div>
              <h3 className="text-sm font-semibold truncate">{node.data.label}</h3>
            </div>
            <div className="flex items-center gap-1">
              {onExport && (
                <Button variant="outline" size="sm" onClick={() => onExport(node.id)} className="h-8 px-2 text-[11px]">
                  <Download className="size-3.5 mr-1" /> Export
                </Button>
              )}
              <Button variant="ghost" size="icon" onClick={onClose} className="size-8">
                <X className="size-4" />
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <NodeEditor node={node} mode={mode} onChange={onChange} />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function NodeEditor({ node, mode, onChange }: { node: Node<PipelineNodeData>; mode: Mode; onChange: (id: string, patch: Partial<PipelineNodeData>) => void }) {
  const setConfig = (patch: Record<string, any>) =>
    onChange(node.id, { config: { ...node.data.config, ...patch } });
  const setLabel = (label: string) => onChange(node.id, { label });

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label>Node name</Label>
        <Input value={node.data.label} onChange={(e) => setLabel(e.target.value)} />
      </div>

      {node.data.kind === "file-upload" && (
        <FileUploadEditor fileName={node.data.config?.fileName} onPick={(name) => setConfig({ fileName: name })} />
      )}

      {node.data.kind === "api-connector" && <ApiConnectorEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "llm-cleaner" && <LLMCleanerEditor config={node.data.config ?? {}} setConfig={setConfig} mode={mode} />}

      {node.data.kind === "excel-parser" && <ExcelParserEditor config={node.data.config ?? {}} setConfig={setConfig} mode={mode} />}

      {node.data.kind === "action" && (
        <ActionEditor mode={node.data.config?.mode ?? "AI"} config={node.data.config ?? {}} setConfig={setConfig} />
      )}

      {node.data.kind === "logic-synthesis" && (
        <>
          <LogicSynthesisEditor config={node.data.config ?? {}} setConfig={setConfig} />
          {mode === "architect" && <CodeOutputPanel snippet={node.data.config?.manifesto?.code} />}
        </>
      )}

      {node.data.kind === "documentation" && <DocumentationEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "risk-api" && <RiskApiEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "concentration-guardrail" && <GuardrailEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "database" && <DatabaseEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "api-output" && <ApiOutputEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "dashboard" && <DashboardEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "data-platform" && <DataPlatformEditor config={node.data.config ?? {}} setConfig={setConfig} mode={mode} />}

      {node.data.kind === "code-node" && <CodeNodeEditor config={node.data.config ?? {}} setConfig={setConfig} />}

      {node.data.kind === "visualization" && <VisualizationEditor config={node.data.config ?? {}} setConfig={setConfig} mode={mode} />}

      {node.data.kind === "model-node" && <ModelNodeEditor config={node.data.config ?? {}} setConfig={setConfig} mode={mode} />}

      <IOInspector node={node} />
      <DataPointPreview node={node} />
    </div>
  );
}

/* ---------- editors ---------- */

function ApiConnectorEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <Field label="Endpoint URL">
        <Input placeholder="https://api.acme-insurance.com/claims" value={config.url ?? ""} onChange={(e) => setConfig({ url: e.target.value })} />
      </Field>
      <Field label="API Key">
        <Input type="password" placeholder="sk_live_..." value={config.apiKey ?? ""} onChange={(e) => setConfig({ apiKey: e.target.value })} />
      </Field>
      <Field label="Method">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={config.method ?? "GET"} onChange={(e) => setConfig({ method: e.target.value })}>
          <option>GET</option><option>POST</option><option>PUT</option>
        </select>
      </Field>
    </div>
  );
}

function LLMCleanerEditor({ config, setConfig, mode }: { config: any; setConfig: (p: any) => void; mode: Mode }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-cyan-50 to-sky-50 p-3">
        <div className="flex items-center gap-2 text-cyan-800"><Wand2 className="size-4" />
          <div className="text-xs font-semibold uppercase tracking-wider">LLM Data Cleaner</div>
        </div>
        <p className="text-[12px] text-cyan-900/80 mt-1">Describe the cleaning rules in plain English.</p>
      </div>
      <Field label="Cleaning instructions">
        <Textarea rows={6} placeholder="Standardize addresses, flag claims over $50k as high-risk, normalize state codes." value={config.prompt ?? ""} onChange={(e) => setConfig({ prompt: e.target.value })} className="resize-none" />
      </Field>
      <DataPreview rows={config.preview ?? DEFAULT_PREVIEW} />
      {mode === "architect" && <CodeOutputPanel snippet={LLM_CODE} />}
    </div>
  );
}

function ExcelParserEditor({ config, setConfig, mode }: { config: any; setConfig: (p: any) => void; mode: Mode }) {
  return (
    <div className="space-y-3">
      <Field label="Spreadsheet">
        <div className="rounded-lg border-2 border-dashed p-5 text-center hover:border-cyan-500/60 hover:bg-cyan-50/40 cursor-pointer">
          <FileSpreadsheet className="size-6 mx-auto mb-2 text-cyan-600" />
          <div className="text-sm font-medium">{config.excelName ?? "Upload .xlsx"}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Sheets, named ranges, formulas parsed</div>
        </div>
      </Field>
      <Field label="Sheet"><Input placeholder="Sheet1" value={config.sheet ?? ""} onChange={(e) => setConfig({ sheet: e.target.value })} /></Field>
      <DataPreview rows={DEFAULT_PREVIEW} />
      {mode === "architect" && <CodeOutputPanel snippet={EXCEL_PARSER_CODE} />}
    </div>
  );
}

function DocumentationEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-violet-50 to-fuchsia-50 p-3 flex items-start gap-2">
        <BookOpen className="size-4 text-violet-700 mt-0.5" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-violet-800">Logic Manifesto</div>
          <p className="text-[12px] text-violet-900/80 mt-1">Auto-attaches a mathematical formula + plain-English summary to the upstream Logic Node.</p>
        </div>
      </div>
      <Field label="Manifesto title">
        <Input placeholder="Burning Cost · v3" value={config.title ?? ""} onChange={(e) => setConfig({ title: e.target.value })} />
      </Field>
      <Field label="Audience notes">
        <Textarea rows={4} placeholder="Notes shown to reviewers / regulators." value={config.notes ?? ""} onChange={(e) => setConfig({ notes: e.target.value })} className="resize-none" />
      </Field>
      <Button variant="outline" size="sm" className="w-full"><Download className="size-4 mr-2" /> Export PDF</Button>
    </div>
  );
}

function RiskApiEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-emerald-50 to-teal-50 p-3 flex items-start gap-2">
        <Cloud className="size-4 text-emerald-700 mt-0.5" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Catastrophe Risk API</div>
          <p className="text-[12px] text-emerald-900/80 mt-1">Streams PML / AAL from your cat-model provider.</p>
        </div>
      </div>
      <Field label="Provider">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={config.provider ?? "AIR Worldwide"} onChange={(e) => setConfig({ provider: e.target.value })}>
          <option>AIR Worldwide</option><option>RMS RiskModeller</option><option>Karen Clark & Co.</option>
        </select>
      </Field>
      <Field label="Peril"><Input placeholder="US Hurricane" value={config.peril ?? "US Hurricane"} onChange={(e) => setConfig({ peril: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="AAL" value="$12.4M" />
        <Stat label="1-in-250 PML" value="$184M" />
      </div>
    </div>
  );
}

function GuardrailEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-amber-50 to-rose-50 p-3 flex items-start gap-2">
        <Shield className="size-4 text-amber-700 mt-0.5" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-800">Concentration Guardrail</div>
          <p className="text-[12px] text-amber-900/80 mt-1">Reject or flag bindings that breach exposure limits.</p>
        </div>
      </div>
      <Field label="Rule"><Input placeholder="Max Florida Exposure ≤ 25%" value={config.rule ?? "Max Florida Exposure ≤ 25%"} onChange={(e) => setConfig({ rule: e.target.value })} /></Field>
      <Field label="Action on breach">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={config.onBreach ?? "Flag"} onChange={(e) => setConfig({ onBreach: e.target.value })}>
          <option>Flag</option><option>Reject</option><option>Notify Underwriter</option>
        </select>
      </Field>
    </div>
  );
}

function DatabaseEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <Field label="Database">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={config.dbType ?? "Postgres"} onChange={(e) => setConfig({ dbType: e.target.value })}>
          <option>Postgres</option><option>MySQL</option><option>Snowflake</option><option>BigQuery</option>
        </select>
      </Field>
      <Field label="Connection string"><Input placeholder="postgres://user:pass@host/db" value={config.conn ?? ""} onChange={(e) => setConfig({ conn: e.target.value })} /></Field>
      <Field label="Table"><Input placeholder="claims_clean" value={config.table ?? ""} onChange={(e) => setConfig({ table: e.target.value })} /></Field>
    </div>
  );
}

function ApiOutputEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <Field label="Endpoint path"><Input placeholder="/api/v1/scored-claims" value={config.endpoint ?? ""} onChange={(e) => setConfig({ endpoint: e.target.value })} /></Field>
      <Field label="Auth">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={config.auth ?? "Bearer Token"} onChange={(e) => setConfig({ auth: e.target.value })}>
          <option>None</option><option>Bearer Token</option><option>API Key</option>
        </select>
      </Field>
      <Button variant="outline" className="w-full" size="sm"><Send className="size-4 mr-2" /> Test endpoint</Button>
    </div>
  );
}

function DashboardEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-teal-50 to-emerald-50 p-3 flex items-start gap-2">
        <MapIcon className="size-4 text-emerald-700 mt-0.5" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Portfolio Dashboard</div>
          <p className="text-[12px] text-emerald-900/80 mt-1">When run, opens a full-screen overlay with geospatial heatmap, EP curve and loss triangles.</p>
        </div>
      </div>
      <Field label="Title"><Input placeholder="Hurricane Season 2026" value={config.title ?? "Hurricane Season 2026"} onChange={(e) => setConfig({ title: e.target.value })} /></Field>
      <div className="rounded-md border bg-muted/40 p-2 text-[11px] text-muted-foreground">
        Includes: heatmap · 1-in-N PML · EP curve · Chain-ladder triangle
      </div>
    </div>
  );
}

/* ---------- shared ---------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-card px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}

function FileUploadEditor({ fileName, onPick }: { fileName?: string; onPick: (name: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <Label>Source file</Label>
      <div onClick={() => ref.current?.click()} className="rounded-lg border-2 border-dashed border-border hover:border-primary/60 hover:bg-accent/40 transition-colors p-6 text-center cursor-pointer">
        <Upload className="size-6 mx-auto mb-2 text-muted-foreground" />
        <div className="text-sm font-medium">{fileName ?? "Click to upload"}</div>
        <div className="text-xs text-muted-foreground mt-0.5">CSV, XLSX, PDF up to 50MB</div>
        <input ref={ref} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f.name); }} />
      </div>
    </div>
  );
}

function ActionEditor({ mode, config, setConfig }: { mode: string; config: any; setConfig: (p: any) => void }) {
  return (
    <div className="space-y-3">
      <Label>Mode</Label>
      <Tabs value={mode} onValueChange={(v) => setConfig({ mode: v })}>
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="AI"><Sparkles className="size-3.5 mr-1.5" />AI</TabsTrigger>
          <TabsTrigger value="Code"><Code2 className="size-3.5 mr-1.5" />Code</TabsTrigger>
          <TabsTrigger value="Excel"><FileSpreadsheet className="size-3.5 mr-1.5" />Excel</TabsTrigger>
        </TabsList>
        <TabsContent value="AI" className="mt-4 space-y-2">
          <Label>Natural language instructions</Label>
          <div className="rounded-lg border bg-card overflow-hidden">
            <Textarea rows={8} placeholder="e.g. Standardize addresses and flag claims over $50,000 as high-risk." value={config.prompt ?? ""} onChange={(e) => setConfig({ prompt: e.target.value })} className="border-0 focus-visible:ring-0 resize-none" />
            <div className="border-t px-3 py-2 flex items-center justify-between bg-muted/40">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Sparkles className="size-3" /> Influxus AI · gpt-4o</span>
              <Button size="sm" variant="ghost" className="h-7 text-xs">Improve prompt</Button>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="Code" className="mt-4 space-y-2">
          <Label>Script (Python / R)</Label>
          <CodeEditor lang={config.lang ?? "python"} value={config.code ?? "import pandas as pd\n\ndef transform(df):\n    df['premium'] = df['premium'].fillna(0)\n    return df\n"} onLang={(l) => setConfig({ lang: l })} onChange={(v) => setConfig({ code: v })} />
        </TabsContent>
        <TabsContent value="Excel" className="mt-4 space-y-2">
          <Label>Excel calculator</Label>
          <div className="rounded-lg border-2 border-dashed p-6 text-center hover:border-primary/60 hover:bg-accent/40 transition-colors cursor-pointer">
            <FileSpreadsheet className="size-6 mx-auto mb-2 text-emerald-600" />
            <div className="text-sm font-medium">{config.excelName ?? "Upload .xlsx calculator"}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Inputs and outputs mapped automatically</div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* CodeEditor moved to ./CodeEditor.tsx */

function CodeOutputPanel({ snippet }: { snippet?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs flex items-center gap-1.5"><Code2 className="size-3.5" /> Code Output (live)</Label>
      <pre className="rounded-md bg-slate-950 text-slate-100 p-3 text-[11.5px] font-mono overflow-x-auto leading-relaxed border border-slate-800">
{snippet ?? "# Generated code will appear here\n# Run synthesis to populate.\n"}
      </pre>
    </div>
  );
}

function DataPreview({ rows }: { rows: { policy: string; state: string; premium: string; flag: string }[] }) {
  return (
    <div className="rounded-lg border overflow-hidden bg-card">
      <div className="px-3 py-1.5 border-b bg-muted/40 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
        <Eye className="size-3" /> Preview Data
      </div>
      <table className="w-full text-[11px]">
        <thead className="bg-muted/30">
          <tr>
            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Policy</th>
            <th className="text-left px-2 py-1 font-medium text-muted-foreground">State</th>
            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Premium</th>
            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Flag</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.policy} className="border-t">
              <td className="px-2 py-1 font-mono">{r.policy}</td>
              <td className="px-2 py-1">{r.state}</td>
              <td className="px-2 py-1">{r.premium}</td>
              <td className="px-2 py-1">
                <span className={r.flag === "High" ? "text-rose-700 bg-rose-50 border border-rose-200 rounded-full px-1.5 py-0.5 text-[10px]" : "text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-1.5 py-0.5 text-[10px]"}>{r.flag}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DEFAULT_PREVIEW = [
  { policy: "PL-00428", state: "FL", premium: "$12,840", flag: "High" },
  { policy: "PL-00429", state: "TX", premium: "$3,210", flag: "OK" },
  { policy: "PL-00430", state: "CA", premium: "$8,415", flag: "OK" },
  { policy: "PL-00431", state: "FL", premium: "$74,900", flag: "High" },
];

const LLM_CODE = `# Auto-generated by Influxus LLM Cleaner
import pandas as pd

def clean(df: pd.DataFrame) -> pd.DataFrame:
    df["state"] = df["state"].str.upper().str.strip()
    df["address"] = df["address"].apply(normalize_address)
    df["risk_flag"] = (df["premium"] > 50_000).map({True: "High", False: "OK"})
    return df
`;

const EXCEL_PARSER_CODE = `# Auto-generated by Influxus Excel Parser
import pandas as pd

def parse(path: str, sheet: str = "Sheet1") -> pd.DataFrame:
    df = pd.read_excel(path, sheet_name=sheet)
    df.columns = [c.lower().strip().replace(" ", "_") for c in df.columns]
    return df
`;

/* ---------- Native data platform ---------- */

const PLATFORM_META: Record<string, { dialect: string; example: string; lang: "sql" | "python"; codeLang: string }> = {
  Snowflake:   { dialect: "Snowflake SQL", example: "SELECT * FROM ANALYTICS.POLICIES_PRICED LIMIT 1000", lang: "sql", codeLang: "sql" },
  Databricks:  { dialect: "Spark SQL",     example: "SELECT * FROM main.claims_curated LIMIT 1000", lang: "sql", codeLang: "sql" },
  BigQuery:    { dialect: "GoogleSQL",     example: "SELECT * FROM `actuarial.policies` LIMIT 1000", lang: "sql", codeLang: "sql" },
  Airtable:    { dialect: "Airtable filterByFormula", example: "AND({Status}='Bound', {Premium}>50000)", lang: "python", codeLang: "python" },
  "SQL Server":{ dialect: "T-SQL",         example: "SELECT TOP 1000 * FROM dbo.Policy", lang: "sql", codeLang: "sql" },
  Postgres:    { dialect: "PostgreSQL",    example: "SELECT * FROM public.claims LIMIT 1000", lang: "sql", codeLang: "sql" },
  S3:          { dialect: "Pandas/Pyarrow",example: "pd.read_parquet('s3://influxus/bordereaux/2026/*.parquet')", lang: "python", codeLang: "python" },
};

function DataPlatformEditor({ config, setConfig, mode }: { config: any; setConfig: (p: any) => void; mode: Mode }) {
  const platform = config.platform ?? "Snowflake";
  const meta = PLATFORM_META[platform] ?? PLATFORM_META.Snowflake;
  const query = config.query ?? meta.example;
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-sky-50 to-blue-50 p-3 flex items-start gap-2">
        <Snowflake className="size-4 text-sky-700 mt-0.5" />
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-800">Native · {platform}</div>
          <p className="text-[12px] text-sky-900/80 mt-1">Read or write directly. Generate {meta.dialect}, export as artifact, or import an existing module.</p>
        </div>
      </div>
      <Field label="Platform">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={platform} onChange={(e) => setConfig({ platform: e.target.value })}>
          {Object.keys(PLATFORM_META).map((p) => <option key={p}>{p}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Account / Host"><Input placeholder="acme.us-east-1" value={config.account ?? ""} onChange={(e) => setConfig({ account: e.target.value })} /></Field>
        <Field label="Database / Base"><Input value={config.database ?? ""} onChange={(e) => setConfig({ database: e.target.value })} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Warehouse / Cluster"><Input value={config.warehouse ?? ""} onChange={(e) => setConfig({ warehouse: e.target.value })} /></Field>
        <Field label="Object / Table"><Input value={config.object ?? ""} onChange={(e) => setConfig({ object: e.target.value })} /></Field>
      </div>
      <Field label="Mode">
        <Tabs value={config.mode ?? "read"} onValueChange={(v) => setConfig({ mode: v })}>
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="read"><ArrowDownToLine className="size-3.5 mr-1.5" />Read</TabsTrigger>
            <TabsTrigger value="write"><ArrowUpFromLine className="size-3.5 mr-1.5" />Write</TabsTrigger>
            <TabsTrigger value="sync"><ArrowRightLeft className="size-3.5 mr-1.5" />Sync</TabsTrigger>
          </TabsList>
        </Tabs>
      </Field>
      <Field label={meta.dialect}>
        <CodeEditor lang={meta.codeLang} value={query} onLang={() => {}} onChange={(v) => setConfig({ query: v })} />
      </Field>
      <div className="rounded-lg border bg-card p-2.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
          <Database className="size-3" /> Artifacts
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <Button variant="outline" size="sm" className="h-7 text-[11px]"><Upload className="size-3 mr-1" />Import module</Button>
          <Button variant="outline" size="sm" className="h-7 text-[11px]"><Download className="size-3 mr-1" />Export {meta.codeLang.toUpperCase()}</Button>
          <Button variant="outline" size="sm" className="h-7 text-[11px]"><FileText className="size-3 mr-1" />Stored proc</Button>
          <Button variant="outline" size="sm" className="h-7 text-[11px]"><FileSpreadsheet className="size-3 mr-1" />Notebook (.ipynb)</Button>
        </div>
      </div>
      {mode === "architect" && (
        <CodeOutputPanel snippet={generatePlatformCode(platform, config.object, query)} />
      )}
    </div>
  );
}

function generatePlatformCode(platform: string, object: string, query: string): string {
  switch (platform) {
    case "Snowflake":
      return `# Snowflake connector\nimport snowflake.connector\nconn = snowflake.connector.connect(account=ACCOUNT, warehouse=WH, database=DB)\ndf = conn.cursor().execute("""${query}""").fetch_pandas_all()\n`;
    case "Databricks":
      return `# Databricks SQL connector\nfrom databricks import sql\nwith sql.connect(server_hostname=HOST, http_path=HTTP_PATH) as c:\n    df = c.cursor().execute("""${query}""").fetchall_arrow().to_pandas()\n`;
    case "BigQuery":
      return `# BigQuery\nfrom google.cloud import bigquery\nclient = bigquery.Client()\ndf = client.query("""${query}""").to_dataframe()\n`;
    case "Airtable":
      return `# Airtable\nfrom pyairtable import Api\napi = Api(API_KEY)\ntbl = api.table(BASE_ID, "${object}")\nrows = tbl.all(formula="""${query}""")\n`;
    case "SQL Server":
      return `-- T-SQL (exportable as stored proc)\nCREATE OR ALTER PROCEDURE usp_${(object || "table").replace(/[^a-z0-9]/gi, "_")} AS\nBEGIN\n  ${query};\nEND\n`;
    case "Postgres":
      return `-- PostgreSQL\nCREATE OR REPLACE VIEW v_${(object || "table").replace(/[^a-z0-9]/gi, "_")} AS\n${query};\n`;
    case "S3":
      return `# S3 / pyarrow\nimport pandas as pd\ndf = pd.read_parquet("${object}")\n`;
    default:
      return query;
  }
}

/* ---------- Code Node (NL ↔ code, multi-language) ---------- */

const CODE_LANG_META: Record<string, { label: string; ext: string; sample: string }> = {
  python: { label: "Python", ext: "py",   sample: "import pandas as pd\n\ndef step(df):\n    df['premium_usd'] = df['premium'] * 1.0\n    return df\n" },
  r:      { label: "R",      ext: "R",    sample: "library(dplyr)\n\nstep <- function(df) {\n  df %>% mutate(premium_usd = premium)\n}\n" },
  sql:    { label: "SQL",    ext: "sql",  sample: "SELECT policy_id, premium * 1.0 AS premium_usd\nFROM upstream\nWHERE state = 'FL'" },
  excel:  { label: "Excel",  ext: "xlsx", sample: "=IF([@Premium]>50000, [@Premium]*1.2, [@Premium])" },
  vba:    { label: "VBA",    ext: "bas",  sample: "Public Function PremiumUSD(p As Double) As Double\n    PremiumUSD = p * 1#\nEnd Function" },
};

function CodeNodeEditor({ config, setConfig }: { config: any; setConfig: (p: any) => void }) {
  const lang = config.lang ?? "python";
  const meta = CODE_LANG_META[lang] ?? CODE_LANG_META.python;
  const authoring = config.authoring ?? "code";
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-gradient-to-br from-slate-50 to-slate-100 p-3 flex items-start gap-2">
        <Code2 className="size-4 text-slate-700 mt-0.5" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-800">Ad-hoc Code Step</div>
          <p className="text-[12px] text-slate-700 mt-1">Write or describe a step in {meta.label}. Toggle between natural language and editable code.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Language">
          <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={lang} onChange={(e) => setConfig({ lang: e.target.value, code: CODE_LANG_META[e.target.value]?.sample })}>
            {Object.entries(CODE_LANG_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <Field label="Authoring">
          <Tabs value={authoring} onValueChange={(v) => setConfig({ authoring: v })}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="nl"><Wand className="size-3.5 mr-1" />NL</TabsTrigger>
              <TabsTrigger value="code"><Code2 className="size-3.5 mr-1" />Code</TabsTrigger>
            </TabsList>
          </Tabs>
        </Field>
      </div>

      {authoring === "nl" && (
        <>
          <Field label="Describe the transformation">
            <Textarea rows={5} placeholder={`e.g. Convert premiums to USD, then keep only Florida policies with premium > $50k.`}
              value={config.prompt ?? ""} onChange={(e) => setConfig({ prompt: e.target.value })} className="resize-none" />
          </Field>
          <Button size="sm" variant="outline" className="w-full"
            onClick={() => setConfig({ code: generateFromNL(lang, config.prompt ?? ""), authoring: "code" })}>
            <Wand2 className="size-3.5 mr-1.5" /> Synthesize {meta.label}
          </Button>
        </>
      )}

      <Field label={`${meta.label} (editable)`}>
        <CodeEditor lang={lang} value={config.code ?? meta.sample} onLang={(l) => setConfig({ lang: l })} onChange={(v) => setConfig({ code: v })} />
      </Field>
      <div className="grid grid-cols-2 gap-1.5">
        <Button variant="outline" size="sm" className="h-7 text-[11px]"><Play className="size-3 mr-1" />Dry run</Button>
        <Button variant="outline" size="sm" className="h-7 text-[11px]"><Download className="size-3 mr-1" />Export .{meta.ext}</Button>
      </div>
    </div>
  );
}

function generateFromNL(lang: string, prompt: string): string {
  const safe = (prompt || "(no description)").replace(/\n/g, " ");
  switch (lang) {
    case "python":
      return `# Synthesized from NL\n# > ${safe}\nimport pandas as pd\n\ndef step(df: pd.DataFrame) -> pd.DataFrame:\n    df['premium_usd'] = df['premium'].astype(float)\n    df = df[(df['state'] == 'FL') & (df['premium_usd'] > 50_000)]\n    return df\n`;
    case "r":
      return `# Synthesized from NL\n# > ${safe}\nlibrary(dplyr)\nstep <- function(df) {\n  df %>% mutate(premium_usd = as.numeric(premium)) %>%\n         filter(state == 'FL', premium_usd > 50000)\n}\n`;
    case "sql":
      return `-- Synthesized from NL\n-- ${safe}\nSELECT *, CAST(premium AS NUMERIC) AS premium_usd\nFROM upstream\nWHERE state = 'FL' AND premium > 50000;`;
    case "excel":
      return `' ${safe}\n=FILTER(Table1, (Table1[state]="FL")*(Table1[premium]>50000))`;
    case "vba":
      return `' Synthesized from NL\n' ${safe}\nPublic Sub FilterPolicies()\n    Dim r As Range\n    For Each r In Range("A2:A1000")\n        If r.Offset(0,2).Value = "FL" And r.Offset(0,3).Value > 50000 Then\n            r.EntireRow.Interior.Color = vbYellow\n        End If\n    Next\nEnd Sub`;
    default:
      return `// ${safe}`;
  }
}

/* ---------- I/O Inspector (universal) ---------- */

const IO_SAMPLES: Record<string, { in: { col: string; type: string; sample: string }[]; out: { col: string; type: string; sample: string }[] }> = {
  default: {
    in:  [
      { col: "policy_id", type: "string", sample: "PL-00428" },
      { col: "state",     type: "string", sample: "FL" },
      { col: "premium",   type: "number", sample: "12840.00" },
      { col: "tiv",       type: "number", sample: "1,840,000" },
    ],
    out: [
      { col: "policy_id",    type: "string", sample: "PL-00428" },
      { col: "premium_usd",  type: "number", sample: "12,840.00" },
      { col: "risk_flag",    type: "enum",   sample: "High" },
      { col: "burning_cost", type: "number", sample: "9,210.50" },
    ],
  },
};

function IOInspector({ node }: { node: Node<PipelineNodeData> }) {
  const io = IO_SAMPLES.default;
  const inRows = node.data.kind === "file-upload" || node.data.kind === "api-connector" || node.data.kind === "data-platform" ? [] : io.in;
  return (
    <details className="rounded-lg border bg-card overflow-hidden group" open>
      <summary className="px-3 py-2 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground bg-muted/40 cursor-pointer flex items-center gap-1.5">
        <ArrowRightLeft className="size-3" /> I/O Inspector
        <span className="ml-auto text-[10px] text-muted-foreground font-normal">in {inRows.length} · out {io.out.length}</span>
      </summary>
      <div className="grid grid-cols-2 divide-x">
        <SchemaList title="Inputs" icon={<ArrowDownToLine className="size-3" />} rows={inRows} emptyText="Source node — no upstream" />
        <SchemaList title="Outputs" icon={<ArrowUpFromLine className="size-3" />} rows={io.out} emptyText="No outputs" />
      </div>
    </details>
  );
}

function SchemaList({ title, icon, rows, emptyText }: { title: string; icon: React.ReactNode; rows: { col: string; type: string; sample: string }[]; emptyText: string }) {
  return (
    <div className="p-2">
      <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1 mb-1.5">
        {icon} {title}
      </div>
      {rows.length === 0 ? (
        <div className="text-[11px] text-muted-foreground italic px-1 py-1.5">{emptyText}</div>
      ) : (
        <ul className="space-y-1">
          {rows.map((r) => (
            <li key={r.col} className="text-[11px] flex items-center justify-between gap-2">
              <span className="font-mono text-foreground truncate">{r.col}</span>
              <span className="text-muted-foreground text-[10px] uppercase">{r.type}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Single Data Point Preview ---------- */

const SAMPLE_POINTS = [
  { policy_id: "PL-00428", state: "FL", premium: 12840, tiv: 1_840_000, risk_flag: "High", burning_cost: 9210.5, peril: "Hurricane" },
  { policy_id: "PL-00429", state: "TX", premium:  3210, tiv:   620_000, risk_flag: "OK",   burning_cost: 1240.2, peril: "Hail" },
  { policy_id: "PL-00430", state: "CA", premium:  8415, tiv:   980_000, risk_flag: "OK",   burning_cost: 3120.0, peril: "Wildfire" },
  { policy_id: "PL-00431", state: "FL", premium: 74900, tiv: 9_200_000, risk_flag: "High", burning_cost: 52100.8, peril: "Hurricane" },
];

function DataPointPreview({ node: _node }: { node: Node<PipelineNodeData> }) {
  const [idx, setIdx] = useState(0);
  const p = SAMPLE_POINTS[idx];
  return (
    <details className="rounded-lg border bg-card overflow-hidden" open>
      <summary className="px-3 py-2 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground bg-muted/40 cursor-pointer flex items-center gap-1.5">
        <Eye className="size-3" /> Single Data Point
        <span className="ml-auto text-[10px] text-muted-foreground font-normal">example · row {idx + 1} of {SAMPLE_POINTS.length}</span>
      </summary>
      <div className="p-3 space-y-3">
        <div className="rounded-md bg-gradient-to-br from-indigo-50 to-sky-50 border border-indigo-100 p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold text-indigo-900">{p.policy_id}</div>
            <span className={p.risk_flag === "High"
              ? "text-rose-700 bg-rose-50 border border-rose-200 rounded-full px-2 py-0.5 text-[10px]"
              : "text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 text-[10px]"}>
              {p.risk_flag} risk
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <KV k="State"   v={p.state} />
            <KV k="Peril"   v={p.peril} />
            <KV k="Premium" v={`$${p.premium.toLocaleString()}`} />
            <KV k="TIV"     v={`$${p.tiv.toLocaleString()}`} />
            <KV k="Burning Cost" v={`$${p.burning_cost.toLocaleString()}`} />
            <KV k="Loss Ratio"  v={`${((p.burning_cost / p.premium) * 100).toFixed(1)}%`} />
          </div>
          <div className="mt-2">
            <div className="text-[10px] uppercase tracking-wider text-indigo-900/70 mb-1">Premium vs Burning Cost</div>
            <div className="h-2 rounded-full bg-indigo-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-rose-500"
                style={{ width: `${Math.min(100, (p.burning_cost / p.premium) * 100)}%` }} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="h-7 text-[11px] flex-1"
            onClick={() => setIdx((i: number) => (i - 1 + SAMPLE_POINTS.length) % SAMPLE_POINTS.length)}>← Prev</Button>
          <Button variant="outline" size="sm" className="h-7 text-[11px] flex-1"
            onClick={() => setIdx((i: number) => (i + 1) % SAMPLE_POINTS.length)}>Next →</Button>
        </div>
      </div>
    </details>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-2 bg-white/70 rounded px-2 py-1 border border-indigo-100/60">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium text-foreground truncate">{v}</span>
    </div>
  );
}

/* ---------- Visualization (BI / Dashboard rendering) ---------- */

const VIZ_META: Record<string, { color: string; embedHint: string; chartTypes: string[]; sample: string }> = {
  "Power BI":      { color: "from-yellow-50 to-amber-50 border-amber-200 text-amber-900",   embedHint: "Workspace · Report ID",         chartTypes: ["dashboard", "report", "tile", "DAX measure"], sample: "https://app.powerbi.com/reportEmbed?reportId=…" },
  "Tableau":       { color: "from-sky-50 to-blue-50 border-blue-200 text-blue-900",         embedHint: "Server URL · Workbook / View",  chartTypes: ["workbook", "view", "story"], sample: "https://10ax.online.tableau.com/t/influxus/views/Underwriting/Overview" },
  "Looker Studio": { color: "from-emerald-50 to-teal-50 border-emerald-200 text-emerald-900",embedHint: "Report ID · Datasource",       chartTypes: ["report", "page"],                     sample: "https://lookerstudio.google.com/embed/reporting/<id>/page/<page>" },
  "Metabase":      { color: "from-indigo-50 to-violet-50 border-indigo-200 text-indigo-900",embedHint: "Site URL · Question / Dashboard ID", chartTypes: ["dashboard", "question"],        sample: "https://metabase.influxus.io/public/dashboard/<uuid>" },
  "Superset":      { color: "from-rose-50 to-fuchsia-50 border-fuchsia-200 text-fuchsia-900",embedHint: "Host · Dashboard ID",          chartTypes: ["dashboard", "chart"],                 sample: "https://superset.influxus.io/superset/dashboard/<id>/" },
  "React":         { color: "from-slate-50 to-slate-100 border-slate-200 text-slate-900",   embedHint: "Generated component path",      chartTypes: ["dashboard", "kpi-grid", "chart"],     sample: "src/dashboards/UnderwritingOverview.tsx" },
};

function VisualizationEditor({ config, setConfig, mode }: { config: any; setConfig: (p: any) => void; mode: Mode }) {
  const target = config.target ?? "Power BI";
  const meta = VIZ_META[target] ?? VIZ_META["Power BI"];
  return (
    <div className="space-y-3">
      <div className={cnSafe("rounded-lg border bg-gradient-to-br p-3 flex items-start gap-2", meta.color)}>
        <BarChart3 className="size-4 mt-0.5" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider">Visualize · {target}</div>
          <p className="text-[12px] mt-1 opacity-80">Render this node's output as an embedded {target} {config.chartType ?? "dashboard"}{target === "React" ? " or auto-generated React component." : "."}</p>
        </div>
      </div>
      <Field label="Visualization target">
        <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={target} onChange={(e) => setConfig({ target: e.target.value })}>
          {Object.keys(VIZ_META).map((p) => <option key={p}>{p === "React" ? "React Dashboard Generator" : p}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Chart / artifact">
          <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={config.chartType ?? meta.chartTypes[0]} onChange={(e) => setConfig({ chartType: e.target.value })}>
            {meta.chartTypes.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Dataset / source">
          <Input value={config.dataset ?? "policies_priced"} onChange={(e) => setConfig({ dataset: e.target.value })} />
        </Field>
      </div>
      <Field label={meta.embedHint}>
        <Input placeholder={meta.sample} value={config.workspace ?? ""} onChange={(e) => setConfig({ workspace: e.target.value })} />
      </Field>
      <Field label="Title"><Input value={config.title ?? "Underwriting Overview"} onChange={(e) => setConfig({ title: e.target.value })} /></Field>
      <Field label="Embed mode">
        <Tabs value={config.embedMode ?? "iframe"} onValueChange={(v) => setConfig({ embedMode: v })}>
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="iframe">Iframe</TabsTrigger>
            <TabsTrigger value="sdk">SDK</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
        </Tabs>
      </Field>

      <VizPreview target={target} title={config.title ?? "Underwriting Overview"} />

      <div className="grid grid-cols-2 gap-1.5">
        <Button variant="outline" size="sm" className="h-7 text-[11px]"><Eye className="size-3 mr-1" />Open preview</Button>
        <Button variant="outline" size="sm" className="h-7 text-[11px]"><Download className="size-3 mr-1" />Export {target === "React" ? ".tsx" : "embed link"}</Button>
      </div>

      {mode === "architect" && (
        <CodeOutputPanel snippet={generateVizCode(target, config.title ?? "Underwriting Overview", config.workspace ?? meta.sample)} />
      )}
    </div>
  );
}

function VizPreview({ target, title }: { target: string; title: string }) {
  // Lightweight inline mock that resembles the chosen BI tool
  const bars = [62, 81, 44, 92, 58, 73, 35, 88, 51, 67];
  if (target === "React") {
    return (
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="px-3 py-1.5 border-b bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
          <LayoutDashboard className="size-3" /> React Preview · auto-generated
        </div>
        <div className="p-3 grid grid-cols-3 gap-2">
          {[
            { k: "GWP", v: "$184M" },
            { k: "Loss Ratio", v: "62.4%" },
            { k: "PML 1-in-250", v: "$92M" },
          ].map((kpi) => (
            <div key={kpi.k} className="rounded-md border bg-gradient-to-br from-indigo-50 to-sky-50 p-2">
              <div className="text-[9px] uppercase tracking-wider text-indigo-700/80">{kpi.k}</div>
              <div className="text-sm font-semibold text-indigo-900">{kpi.v}</div>
            </div>
          ))}
        </div>
        <div className="px-3 pb-3">
          <div className="flex items-end gap-1 h-16">
            {bars.map((b, i) => (
              <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-indigo-500 to-sky-400" style={{ height: `${b}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  const accent = target === "Power BI" ? "from-amber-400 to-yellow-300"
    : target === "Tableau" ? "from-blue-500 to-sky-400"
    : target === "Looker Studio" ? "from-emerald-500 to-teal-400"
    : target === "Metabase" ? "from-indigo-500 to-violet-400"
    : "from-rose-500 to-fuchsia-400";
  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <div className="px-3 py-1.5 border-b bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
        <BarChart3 className="size-3" /> {target} embed · {title}
      </div>
      <div className="p-3">
        <div className="flex items-end gap-1 h-20">
          {bars.map((b, i) => (
            <div key={i} className={`flex-1 rounded-t bg-gradient-to-t ${accent}`} style={{ height: `${b}%` }} />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-md border bg-muted/30 px-2 py-1.5">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Updated</div>
            <div className="font-medium">2 min ago</div>
          </div>
          <div className="rounded-md border bg-muted/30 px-2 py-1.5">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Rows</div>
            <div className="font-medium">12,480</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function generateVizCode(target: string, title: string, ref: string): string {
  switch (target) {
    case "Power BI":
      return `// Power BI embed (powerbi-client-react)\nimport { PowerBIEmbed } from 'powerbi-client-react';\nimport { models } from 'powerbi-client';\n\nexport const ${slug(title)} = () => (\n  <PowerBIEmbed embedConfig={{\n    type: 'report',\n    embedUrl: '${ref}',\n    accessToken: TOKEN,\n    tokenType: models.TokenType.Embed,\n  }} cssClassName=\"h-[480px]\" />\n);\n`;
    case "Tableau":
      return `<!-- Tableau JS API -->\n<script src=\"https://10ax.online.tableau.com/javascripts/api/tableau-2.min.js\"></script>\n<div id=\"viz\"></div>\n<script>\n  new tableau.Viz(document.getElementById('viz'), '${ref}', { hideTabs: true, height: '480px' });\n</script>\n`;
    case "Looker Studio":
      return `<iframe src=\"${ref}\" width=\"100%\" height=\"480\" frameborder=\"0\" allowfullscreen></iframe>\n`;
    case "Metabase":
      return `// Signed embed token\nimport jwt from 'jsonwebtoken';\nconst payload = { resource: { dashboard: DASHBOARD_ID }, params: {}, exp: Math.round(Date.now()/1000) + 600 };\nconst token = jwt.sign(payload, METABASE_SECRET);\nconst src = \`${ref.replace("public/dashboard/<uuid>", "embed/dashboard/\\${token}")}#bordered=true&titled=true\`;\n`;
    case "Superset":
      return `// Superset embedded SDK\nimport { embedDashboard } from '@superset-ui/embedded-sdk';\nembedDashboard({\n  id: 'DASHBOARD_UUID',\n  supersetDomain: 'https://superset.influxus.io',\n  mountPoint: document.getElementById('superset'),\n  fetchGuestToken: () => getToken(),\n  dashboardUiConfig: { hideTitle: true },\n});\n`;
    case "React":
      return `// Generated React + Recharts dashboard\nimport { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';\n\nexport function ${slug(title)}({ data }) {\n  return (\n    <div className=\"grid grid-cols-3 gap-3\">\n      <KPI label=\"GWP\" value=\"$184M\" />\n      <KPI label=\"Loss Ratio\" value=\"62.4%\" />\n      <KPI label=\"PML 1-in-250\" value=\"$92M\" />\n      <div className=\"col-span-3 h-64\">\n        <ResponsiveContainer><BarChart data={data}><XAxis dataKey=\"month\"/><YAxis/><Bar dataKey=\"gwp\" fill=\"#6366f1\"/></BarChart></ResponsiveContainer>\n      </div>\n    </div>\n  );\n}\n`;
    default:
      return `// Embed for ${target}\n// ${ref}`;
  }
}

function slug(s: string): string {
  return s.replace(/[^a-zA-Z0-9]+/g, "");
}

// Tailwind cn helper that tolerates the gradient class string from VIZ_META
function cnSafe(...parts: (string | undefined | false)[]): string {
  return parts.filter(Boolean).join(" ");
}

/* ---------- Model Node Editor ---------- */

const MODEL_KINDS = [
  { id: "OCR",         label: "OCR Engine",          icon: ScanLine, providers: ["AWS Textract", "Google Document AI", "Azure Form Recognizer", "Tesseract"], tasks: ["ocr", "form-extraction", "table-extraction"] },
  { id: "Multi-Modal", label: "Multi-Modal LLM",     icon: Brain,    providers: ["Lovable AI", "OpenAI GPT-4o", "Anthropic Claude 3.5", "Google Gemini"],     tasks: ["vision-language", "image-caption", "doc-qa"] },
  { id: "ML Cloud",    label: "Cloud ML Model",      icon: Cloud,    providers: ["AWS SageMaker", "Google Vertex AI", "Azure ML", "Databricks Model Serving"], tasks: ["tabular-classification", "tabular-regression", "forecasting"] },
  { id: "API",         label: "External Model API",  icon: Send,     providers: ["HuggingFace", "Replicate", "Cohere", "Custom REST"],                          tasks: ["classification", "embedding", "generation"] },
  { id: "Databricks",  label: "Databricks Notebook", icon: Cpu,      providers: ["Databricks"],                                                                  tasks: ["scoring", "training", "feature-engineering"] },
  { id: "Pickle",      label: "Upload Pickle (.pkl)",icon: Package,  providers: ["Influxus Hosted"],                                                             tasks: ["tabular-classification", "tabular-regression"] },
  { id: "Container",   label: "Custom Container",    icon: Cloud,    providers: ["Influxus Hosted"],                                                             tasks: ["custom"] },
];

function ModelNodeEditor({ config, setConfig, mode }: { config: any; setConfig: (p: any) => void; mode: Mode }) {
  const kind = config.modelKind ?? "ML Cloud";
  const meta = MODEL_KINDS.find((m) => m.id === kind) ?? MODEL_KINDS[2];
  const Icon = meta.icon;
  return (
    <div className="space-y-4">
      {/* Model kind picker */}
      <div>
        <Label className="mb-1.5 block">Model type</Label>
        <div className="grid grid-cols-2 gap-1.5">
          {MODEL_KINDS.map((m) => {
            const MI = m.icon;
            const active = m.id === kind;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setConfig({ modelKind: m.id, provider: m.providers[0], task: m.tasks[0] })}
                className={cnSafe(
                  "flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] text-left transition-colors",
                  active ? "bg-primary/10 border-primary/50 text-primary" : "bg-card hover:border-primary/30",
                )}
              >
                <MI className="size-3.5 shrink-0" />
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border bg-gradient-to-br from-purple-500/8 to-pink-500/5 px-3 py-2.5 flex items-center gap-2.5">
        <div className="size-8 rounded-md bg-white/80 border flex items-center justify-center shadow-sm">
          <Icon className="size-4 text-purple-700" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] uppercase tracking-wider text-purple-700/80 font-medium">{kind}</div>
          <div className="text-xs font-medium truncate">{meta.label}</div>
        </div>
      </div>

      <Field label="Provider">
        <select
          className="w-full h-9 rounded-md border bg-background px-2 text-sm"
          value={config.provider ?? meta.providers[0]}
          onChange={(e) => setConfig({ provider: e.target.value })}
        >
          {meta.providers.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </Field>

      <Field label="Model name / ID">
        <Input
          placeholder="e.g. claims-severity-xgb-v3"
          value={config.modelName ?? ""}
          onChange={(e) => setConfig({ modelName: e.target.value })}
        />
      </Field>

      <Field label="Task">
        <select
          className="w-full h-9 rounded-md border bg-background px-2 text-sm"
          value={config.task ?? meta.tasks[0]}
          onChange={(e) => setConfig({ task: e.target.value })}
        >
          {meta.tasks.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>

      {/* Per-kind config */}
      {kind === "API" && (
        <>
          <Field label="Inference endpoint">
            <Input placeholder="https://api-inference.example.com/v1/predict" value={config.endpoint ?? ""} onChange={(e) => setConfig({ endpoint: e.target.value })} />
          </Field>
          <Field label="API key">
            <Input type="password" placeholder="sk_..." value={config.apiKey ?? ""} onChange={(e) => setConfig({ apiKey: e.target.value })} />
          </Field>
        </>
      )}

      {kind === "Databricks" && (
        <>
          <Field label="Workspace URL">
            <Input placeholder="https://acme.cloud.databricks.com" value={config.workspaceUrl ?? ""} onChange={(e) => setConfig({ workspaceUrl: e.target.value })} />
          </Field>
          <Field label="Notebook path">
            <Input placeholder="/Workspace/Insurance/Models/fraud_scoring_v4" value={config.notebookPath ?? ""} onChange={(e) => setConfig({ notebookPath: e.target.value })} />
          </Field>
          <Field label="Cluster / warehouse">
            <Input placeholder="ml-serving-cluster" value={config.cluster ?? ""} onChange={(e) => setConfig({ cluster: e.target.value })} />
          </Field>
        </>
      )}

      {kind === "ML Cloud" && (
        <Field label="Deployed endpoint">
          <Input placeholder="claims-severity-prod" value={config.endpoint ?? ""} onChange={(e) => setConfig({ endpoint: e.target.value })} />
        </Field>
      )}

      {kind === "Pickle" && (
        <Field label="Upload .pkl / .joblib">
          <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed rounded-lg px-3 py-5 cursor-pointer hover:bg-muted/40 transition-colors">
            <Package className="size-5 text-purple-700" />
            <span className="text-xs font-medium">{config.pickleFile || "Click to upload model file"}</span>
            <span className="text-[10.5px] text-muted-foreground">sklearn · xgboost · lightgbm · pytorch state_dict</span>
            <input
              type="file"
              className="hidden"
              accept=".pkl,.joblib,.pt,.pth,.onnx"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setConfig({ pickleFile: f.name, modelName: f.name.replace(/\.[^.]+$/, "") });
              }}
            />
          </label>
        </Field>
      )}

      {kind === "Container" && (
        <Field label="Docker image">
          <Input placeholder="ghcr.io/acme/insurer-model:latest" value={config.image ?? ""} onChange={(e) => setConfig({ image: e.target.value })} />
        </Field>
      )}

      {(kind === "OCR" || kind === "Multi-Modal") && (
        <Field label="Document / image column">
          <Input placeholder="document_url" value={config.inputColumn ?? ""} onChange={(e) => setConfig({ inputColumn: e.target.value })} />
        </Field>
      )}

      {!(kind === "OCR" || kind === "Multi-Modal") && (
        <Field label="Input column / features">
          <Input placeholder="features" value={config.inputColumn ?? ""} onChange={(e) => setConfig({ inputColumn: e.target.value })} />
        </Field>
      )}

      <Field label="Output column">
        <Input placeholder="prediction" value={config.outputColumn ?? ""} onChange={(e) => setConfig({ outputColumn: e.target.value })} />
      </Field>

      {/* Paid inference toggle */}
      <div className="rounded-lg border bg-amber-50/50 border-amber-200 px-3 py-2.5 space-y-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={!!config.paid}
            onChange={(e) => setConfig({ paid: e.target.checked })}
            className="size-4 accent-amber-600"
          />
          <Coins className="size-4 text-amber-700" />
          <span className="text-xs font-medium text-amber-900">Enable paid inference</span>
        </label>
        {config.paid && (
          <div className="pl-6 space-y-1.5">
            <Label className="text-[11px] text-amber-900">Price per call (USD)</Label>
            <Input
              type="number"
              step="0.0001"
              value={config.pricePerCall ?? "0.002"}
              onChange={(e) => setConfig({ pricePerCall: e.target.value })}
              className="h-8 bg-white"
            />
            <p className="text-[10.5px] text-amber-800/80">
              Charged per inference call. Billed to your Influxus workspace.
            </p>
          </div>
        )}
      </div>

      {mode === "architect" && (
        <CodeOutputPanel snippet={generateModelCode(kind, config)} />
      )}
    </div>
  );
}

function generateModelCode(kind: string, c: any): string {
  const name = c.modelName || "model";
  switch (kind) {
    case "OCR":
      return `# OCR via ${c.provider}\nfrom influxus.models import ocr\n\ndef step(df):\n    df["${c.outputColumn || "extracted_text"}"] = df["${c.inputColumn || "document_url"}"].apply(\n        lambda url: ocr.extract(url, provider="${c.provider}", model="${name}")\n    )\n    return df\n`;
    case "Multi-Modal":
      return `# Multi-modal vision+text via ${c.provider}\nfrom influxus.models import vision\n\ndef step(df):\n    df["${c.outputColumn || "label"}"] = df["${c.inputColumn || "claim_photo"}"].apply(\n        lambda img: vision.describe(img, model="${name}", task="${c.task}")\n    )\n    return df\n`;
    case "ML Cloud":
      return `# Cloud ML inference (${c.provider})\nimport boto3, json\n\nrt = boto3.client("sagemaker-runtime")\n\ndef step(df):\n    payload = df[["${c.inputColumn || "features"}"]].to_json(orient="records")\n    r = rt.invoke_endpoint(EndpointName="${c.endpoint || name}", ContentType="application/json", Body=payload)\n    df["${c.outputColumn || "prediction"}"] = json.loads(r["Body"].read())\n    return df\n`;
    case "API":
      return `# External model API\nimport requests\n\ndef step(df):\n    out = []\n    for v in df["${c.inputColumn || "text"}"]:\n        r = requests.post("${c.endpoint || ""}",\n            headers={"Authorization": "Bearer " + os.environ["MODEL_API_KEY"]},\n            json={"inputs": v})\n        out.append(r.json())\n    df["${c.outputColumn || "label"}"] = out\n    return df\n`;
    case "Databricks":
      return `# Trigger Databricks notebook as model\nfrom databricks.sdk import WorkspaceClient\n\nw = WorkspaceClient(host="${c.workspaceUrl || ""}")\n\ndef step(df):\n    run = w.jobs.submit(\n        run_name="${name}",\n        tasks=[{"notebook_task": {"notebook_path": "${c.notebookPath || ""}",\n            "base_parameters": {"input_table": "tmp_input"}},\n            "existing_cluster_id": "${c.cluster || ""}"}],\n    ).result()\n    df["${c.outputColumn || "score"}"] = run.notebook_output["result"]\n    return df\n`;
    case "Pickle":
      return `# Hosted pickle inference (paid)\nfrom influxus.models import hosted\n\nmodel = hosted.load("${c.pickleFile || name}")\n\ndef step(df):\n    df["${c.outputColumn || "score"}"] = model.predict(df[["${c.inputColumn || "features"}"]])\n    return df\n`;
    case "Container":
      return `# Custom container inference\nimport requests\n\ndef step(df):\n    r = requests.post("https://serve.influxus.dev/${name}/invoke",\n        json={"rows": df.to_dict(orient="records")})\n    df["${c.outputColumn || "result"}"] = r.json()["predictions"]\n    return df\n`;
    default:
      return `# ${kind} model · ${name}\n`;
  }
}
