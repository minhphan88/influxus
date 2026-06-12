import { Handle, Position, type NodeProps } from "reactflow";
import { motion } from "framer-motion";
import {
  Upload, Plug, Sparkles, Database, Send, CheckCircle2, Loader2, AlertCircle,
  FunctionSquare, ShieldCheck, FileSpreadsheet, Wand2, FileText, Shield,
  Map as MapIcon, Cloud, Code2, Snowflake, BarChart3, Brain, Coins,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NodeKind =
  | "file-upload"
  | "api-connector"
  | "llm-cleaner"
  | "excel-parser"
  | "action"
  | "logic-synthesis"
  | "documentation"
  | "risk-api"
  | "concentration-guardrail"
  | "database"
  | "api-output"
  | "dashboard"
  | "data-platform"
  | "code-node"
  | "visualization"
  | "model-node";

export type RunStatus = "idle" | "running" | "success" | "error";

export type PipelineNodeData = {
  label: string;
  kind: NodeKind;
  status?: RunStatus;
  config?: Record<string, any>;
  mode?: "workflow" | "architect";
};

type Group = "ingest-in" | "ingest-tx" | "action" | "pricing" | "doc" | "risk" | "guard" | "output" | "dashboard" | "platform" | "code" | "viz" | "model";

const KIND_META: Record<NodeKind, {
  icon: React.ComponentType<{ className?: string }>;
  group: Group;
  subtitle: string;
}> = {
  "file-upload":          { icon: Upload, group: "ingest-in",  subtitle: "Ingest · File" },
  "api-connector":        { icon: Plug, group: "ingest-in",    subtitle: "Ingest · API" },
  "llm-cleaner":          { icon: Wand2, group: "ingest-tx",   subtitle: "Ingest · LLM Cleaner" },
  "excel-parser":         { icon: FileSpreadsheet, group: "ingest-tx", subtitle: "Ingest · Excel Parser" },
  action:                 { icon: Sparkles, group: "action",   subtitle: "Action · Transform" },
  "logic-synthesis":      { icon: FunctionSquare, group: "pricing", subtitle: "Price · Logic Node" },
  documentation:          { icon: FileText, group: "doc",      subtitle: "Price · Documentation" },
  "risk-api":             { icon: Cloud, group: "risk",        subtitle: "Portfolio · Risk API" },
  "concentration-guardrail": { icon: Shield, group: "guard",   subtitle: "Portfolio · Guardrail" },
  database:               { icon: Database, group: "output",   subtitle: "Output · Database" },
  "api-output":           { icon: Send, group: "output",       subtitle: "Output · API" },
  dashboard:              { icon: MapIcon, group: "dashboard", subtitle: "Portfolio · Dashboard" },
  "data-platform":        { icon: Snowflake, group: "platform", subtitle: "Native · Data Platform" },
  "code-node":            { icon: Code2, group: "code",        subtitle: "Code · Ad-hoc" },
  "visualization":        { icon: BarChart3, group: "viz",     subtitle: "Visualize · BI" },
  "model-node":           { icon: Brain, group: "model",       subtitle: "Model · Inference" },
};

const GROUP_COLORS: Record<Group, string> = {
  "ingest-in":  "from-sky-500/12 to-cyan-500/5 border-sky-500/30 text-sky-700",
  "ingest-tx":  "from-cyan-500/12 to-teal-500/5 border-cyan-500/30 text-cyan-700",
  action:       "from-indigo-500/10 to-violet-500/5 border-indigo-500/30 text-indigo-700",
  pricing:      "from-indigo-500/12 to-violet-500/5 border-indigo-500/30 text-indigo-700",
  doc:          "from-violet-500/10 to-fuchsia-500/5 border-violet-500/30 text-violet-700",
  risk:         "from-emerald-500/12 to-teal-500/5 border-emerald-500/30 text-emerald-700",
  guard:        "from-amber-500/12 to-rose-500/5 border-amber-500/30 text-amber-800",
  output:       "from-emerald-500/10 to-emerald-500/5 border-emerald-500/30 text-emerald-700",
  dashboard:    "from-teal-500/12 to-emerald-500/5 border-teal-500/30 text-teal-700",
  platform:     "from-sky-500/12 to-blue-500/5 border-sky-500/30 text-sky-800",
  code:         "from-slate-700/10 to-slate-500/5 border-slate-500/30 text-slate-800",
  viz:          "from-fuchsia-500/12 to-amber-500/5 border-fuchsia-500/30 text-fuchsia-800",
  model:        "from-purple-500/12 to-pink-500/5 border-purple-500/30 text-purple-800",
};

const STATUS_RING: Record<RunStatus, string> = {
  idle: "ring-0",
  running: "ring-2 ring-indigo-400 ring-offset-2 ring-offset-background",
  success: "ring-2 ring-emerald-500 ring-offset-2 ring-offset-background",
  error: "ring-2 ring-destructive ring-offset-2 ring-offset-background",
};

const SYNTH_LABEL: Record<string, string> = {
  pure: "Pure NL",
  reference: "Reference",
  excel: "Excel-to-Code",
};

const TERMINAL: NodeKind[] = ["database", "api-output", "dashboard"];
const SOURCE_ONLY: NodeKind[] = ["file-upload", "api-connector"];

export function PipelineNode({ data, selected }: NodeProps<PipelineNodeData>) {
  const meta = KIND_META[data.kind];
  const Icon = meta.icon;
  const status = data.status ?? "idle";
  const showTarget = !SOURCE_ONLY.includes(data.kind);
  const showSource = !TERMINAL.includes(data.kind);
  const documented = data.kind === "logic-synthesis" && !!data.config?.manifesto;
  const isWorkflow = data.mode !== "architect";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      whileHover={{ y: -2 }}
      className={cn(
        "rounded-2xl border bg-card min-w-[256px] transition-all",
        "shadow-[0_2px_4px_-2px_rgba(15,23,42,0.08),0_8px_24px_-12px_rgba(15,23,42,0.18)]",
        "hover:shadow-[0_4px_8px_-2px_rgba(15,23,42,0.10),0_16px_36px_-14px_rgba(15,23,42,0.28)]",
        "dark:shadow-[0_2px_4px_-2px_rgba(0,0,0,0.5),0_10px_30px_-12px_rgba(0,0,0,0.6)]",
        selected && "ring-2 ring-primary/60 ring-offset-2 ring-offset-background",
        STATUS_RING[status],
      )}
    >
      {showTarget && <Handle type="target" position={Position.Left} />}
      <div className={cn("rounded-t-2xl border-b bg-gradient-to-br px-3.5 py-2.5 flex items-center gap-2.5", GROUP_COLORS[meta.group])}>
        <div className="size-8 rounded-lg bg-white/80 dark:bg-white/10 border border-white/60 dark:border-white/10 flex items-center justify-center shadow-sm">
          <Icon className="size-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10.5px] uppercase tracking-wider opacity-75 font-medium">{meta.subtitle}</div>
          <div className="text-sm font-semibold text-foreground truncate">{data.label}</div>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="px-3.5 py-3 text-xs text-muted-foreground space-y-1.5">
        {data.kind === "action" && (
          <span>Mode: <b className="text-foreground">{data.config?.mode ?? "AI"}</b></span>
        )}
        {data.kind === "logic-synthesis" && (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate">{SYNTH_LABEL[data.config?.synthMode ?? "pure"]}</span>
            {documented && (
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-1.5 py-0.5 text-[10px] font-medium">
                <ShieldCheck className="size-3" /> Documented
              </span>
            )}
          </div>
        )}
        {data.kind === "documentation" && (
          <span className="truncate block">Auto-attached manifesto</span>
        )}
        {data.kind === "file-upload" && (
          <span>{data.config?.fileName ?? "No file selected"}</span>
        )}
        {data.kind === "api-connector" && (
          <span className="truncate block">{data.config?.url ?? "No endpoint"}</span>
        )}
        {data.kind === "llm-cleaner" && (
          <span className="truncate block">{data.config?.prompt ? truncate(data.config.prompt, 38) : "Describe cleaning rules"}</span>
        )}
        {data.kind === "excel-parser" && (
          <span>{data.config?.excelName ?? "No spreadsheet"}</span>
        )}
        {data.kind === "risk-api" && (
          <span>Provider: <b className="text-foreground">{data.config?.provider ?? "AIR Worldwide"}</b></span>
        )}
        {data.kind === "concentration-guardrail" && (
          <span className="truncate block">{data.config?.rule ?? "Max FL exposure ≤ 25%"}</span>
        )}
        {data.kind === "database" && (
          <span>{data.config?.dbType ?? "Postgres"} · {data.config?.table ?? "table"}</span>
        )}
        {data.kind === "api-output" && (
          <span className="truncate block">{data.config?.endpoint ?? "/api/output"}</span>
        )}
        {data.kind === "dashboard" && (
          <span className="truncate block">Geospatial · EP Curve · Loss Triangles</span>
        )}
        {data.kind === "data-platform" && (
          <span className="truncate block">
            <b className="text-foreground">{data.config?.platform ?? "Snowflake"}</b>
            {data.config?.object ? ` · ${data.config.object}` : ""}
          </span>
        )}
        {data.kind === "code-node" && (
          <span className="truncate block">
            <b className="text-foreground uppercase">{data.config?.lang ?? "python"}</b>
            {" · "}
            {data.config?.authoring === "nl" ? "NL → code" : "code"}
          </span>
        )}
        {data.kind === "visualization" && (
          <span className="truncate block">
            <b className="text-foreground">{data.config?.target ?? "Power BI"}</b>
            {" · "}
            {data.config?.chartType ?? "dashboard"}
          </span>
        )}
        {data.kind === "model-node" && (
          <div className="space-y-1">
            <span className="truncate block">
              <b className="text-foreground">{data.config?.modelKind ?? "ML Cloud"}</b>
              {data.config?.modelName ? ` · ${data.config.modelName}` : ""}
            </span>
            {data.config?.paid && (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-1.5 py-0.5">
                <Coins className="size-3" /> Paid inference · ${data.config?.pricePerCall ?? "0.002"}/call
              </span>
            )}
          </div>
        )}

        {/* Mode-specific badge */}
        {isWorkflow ? (
          <ConnectionBadge kind={data.kind} config={data.config} />
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] text-violet-700 bg-violet-50 border border-violet-200 rounded-full px-1.5 py-0.5">
            <Code2 className="size-3" /> Architect
          </span>
        )}
      </div>
      {showSource && <Handle type="source" position={Position.Right} />}
    </motion.div>
  );
}

function ConnectionBadge({ kind, config }: { kind: NodeKind; config?: Record<string, any> }) {
  let connected = false;
  let label = "";
  switch (kind) {
    case "file-upload":   connected = !!config?.fileName; label = connected ? "File ready" : "No source"; break;
    case "excel-parser":  connected = !!config?.excelName; label = connected ? "Sheet linked" : "No sheet"; break;
    case "api-connector": connected = !!config?.url; label = connected ? "API connected" : "Not connected"; break;
    case "api-output":    connected = !!config?.endpoint; label = connected ? "Endpoint live" : "No endpoint"; break;
    case "database":      connected = !!config?.conn; label = connected ? "DB connected" : "No connection"; break;
    case "risk-api":      connected = true; label = `${config?.provider ?? "AIR"} linked`; break;
    case "dashboard":     connected = true; label = "Visual ready"; break;
    case "data-platform": connected = !!config?.account; label = connected ? `${config?.platform ?? "Platform"} linked` : "Not connected"; break;
    case "code-node":     connected = !!(config?.code || config?.prompt); label = connected ? "Script ready" : "Empty script"; break;
    case "visualization": connected = !!config?.workspace; label = connected ? `${config?.target ?? "BI"} live` : `${config?.target ?? "BI"} draft`; break;
    case "model-node":    connected = !!(config?.modelName || config?.endpoint || config?.pickleFile || config?.notebookPath); label = connected ? `${config?.modelKind ?? "Model"} loaded` : `${config?.modelKind ?? "Model"} not set`; break;
    default:              connected = true; label = "Ready";
  }
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[10px] rounded-full px-1.5 py-0.5 border",
      connected
        ? "text-emerald-700 bg-emerald-50 border-emerald-200"
        : "text-amber-700 bg-amber-50 border-amber-200",
    )}>
      <span className={cn("size-1.5 rounded-full", connected ? "bg-emerald-500" : "bg-amber-500")} />
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: RunStatus }) {
  if (status === "idle") return null;
  if (status === "running") return <Loader2 className="size-4 text-indigo-600 animate-spin" />;
  if (status === "success") return <CheckCircle2 className="size-4 text-emerald-600" />;
  return <AlertCircle className="size-4 text-destructive" />;
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
