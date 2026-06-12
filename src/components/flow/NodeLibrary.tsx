import {
  Upload, Plug, Sparkles, Database, Send, Workflow, FunctionSquare,
  Wand2, FileSpreadsheet, FileText, Shield, Cloud, Map as MapIcon,
  Snowflake, Code2, ChevronDown, BarChart3, LayoutDashboard, PieChart, LineChart, Activity,
  Brain, ScanLine, Boxes, Package, Cpu,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { NodeKind } from "./PipelineNode";
import { STAGES, type Stage } from "./stages";
import { cn } from "@/lib/utils";

type LibItem = { kind: NodeKind; label: string; icon: React.ComponentType<{ className?: string }>; desc: string; preset?: Record<string, any> };

const PLATFORM_SECTION = {
  title: "Native Platforms",
  items: [
    { kind: "data-platform" as NodeKind, label: "Snowflake",  icon: Snowflake, desc: "Warehouse · SQL · UDF",     preset: { platform: "Snowflake",  warehouse: "ACTUARIAL_WH", database: "RISK_DB", object: "policies_priced" } },
    { kind: "data-platform" as NodeKind, label: "Databricks", icon: Cloud,     desc: "Lakehouse · Spark · MLflow", preset: { platform: "Databricks", warehouse: "default",       database: "main",    object: "claims_curated" } },
    { kind: "data-platform" as NodeKind, label: "BigQuery",   icon: Database,  desc: "GCP · SQL · ML",            preset: { platform: "BigQuery",   database: "actuarial",     object: "policies" } },
    { kind: "data-platform" as NodeKind, label: "Airtable",   icon: FileText,  desc: "Bases · views · grids",     preset: { platform: "Airtable",   database: "Underwriting",  object: "Submissions" } },
    { kind: "data-platform" as NodeKind, label: "SQL Server", icon: Database,  desc: "T-SQL · stored procs",      preset: { platform: "SQL Server", database: "PolicyAdmin",   object: "dbo.Policy" } },
    { kind: "data-platform" as NodeKind, label: "Postgres",   icon: Database,  desc: "Schemas · pgSQL",           preset: { platform: "Postgres",   database: "influxus",      object: "public.claims" } },
    { kind: "data-platform" as NodeKind, label: "S3 Bucket",  icon: Cloud,     desc: "Parquet · CSV · Iceberg",   preset: { platform: "S3",         database: "s3://influxus", object: "bordereaux/2026/*.parquet" } },
  ],
};

const CODE_SECTION = {
  title: "Code · Ad-hoc",
  items: [
    { kind: "code-node" as NodeKind, label: "Python",         icon: Code2,           desc: "pandas · numpy · NL → code", preset: { lang: "python", authoring: "code" } },
    { kind: "code-node" as NodeKind, label: "R",              icon: Code2,           desc: "tidyverse · actuar",         preset: { lang: "r",      authoring: "code" } },
    { kind: "code-node" as NodeKind, label: "SQL",            icon: Code2,           desc: "Inline query step",          preset: { lang: "sql",    authoring: "code" } },
    { kind: "code-node" as NodeKind, label: "Excel Formula",  icon: FileSpreadsheet, desc: "Cell-style formula",         preset: { lang: "excel",  authoring: "code" } },
    { kind: "code-node" as NodeKind, label: "VBA",            icon: Code2,           desc: "Legacy macro",               preset: { lang: "vba",    authoring: "code" } },
  ],
};

const VIZ_SECTION = {
  title: "Visualization",
  items: [
    { kind: "visualization" as NodeKind, label: "Power BI",         icon: BarChart3,       desc: "Embed report · DAX",        preset: { target: "Power BI",     chartType: "dashboard", embedMode: "iframe" } },
    { kind: "visualization" as NodeKind, label: "Tableau",          icon: LineChart,       desc: "Server / Cloud workbook",   preset: { target: "Tableau",      chartType: "workbook",  embedMode: "iframe" } },
    { kind: "visualization" as NodeKind, label: "Looker Studio",    icon: PieChart,        desc: "Google datasource report",  preset: { target: "Looker Studio",chartType: "report",    embedMode: "iframe" } },
    { kind: "visualization" as NodeKind, label: "Metabase",         icon: Activity,        desc: "SQL question · dashboard",  preset: { target: "Metabase",     chartType: "dashboard", embedMode: "iframe" } },
    { kind: "visualization" as NodeKind, label: "Superset",         icon: BarChart3,       desc: "Open-source charts",        preset: { target: "Superset",     chartType: "dashboard", embedMode: "iframe" } },
    { kind: "visualization" as NodeKind, label: "React Dashboard",  icon: LayoutDashboard, desc: "Generate React + Recharts", preset: { target: "React",        chartType: "dashboard", embedMode: "code" } },
  ],
};

const MODELS_SECTION = {
  title: "Models · Inference",
  items: [
    { kind: "model-node" as NodeKind, label: "OCR Engine",         icon: ScanLine, desc: "PDF / image → text", preset: { modelKind: "OCR",          provider: "AWS Textract",   modelName: "textract-forms-v3", task: "ocr",              inputColumn: "document_url", outputColumn: "extracted_text", paid: true,  pricePerCall: "0.0015" } },
    { kind: "model-node" as NodeKind, label: "Multi-Modal LLM",    icon: Brain,    desc: "Text + image reasoning", preset: { modelKind: "Multi-Modal",  provider: "Lovable AI",     modelName: "gemini-3-flash",    task: "vision-language",  inputColumn: "claim_photo",  outputColumn: "damage_label",   paid: true,  pricePerCall: "0.004" } },
    { kind: "model-node" as NodeKind, label: "Cloud ML Model",     icon: Cloud,    desc: "SageMaker / Vertex / Azure ML", preset: { modelKind: "ML Cloud",     provider: "AWS SageMaker",  modelName: "claims-severity-xgb", task: "tabular-regression", inputColumn: "features", outputColumn: "prediction",   paid: false, pricePerCall: "0.0008" } },
    { kind: "model-node" as NodeKind, label: "External Model API", icon: Plug,     desc: "Any REST inference endpoint", preset: { modelKind: "API",          provider: "HuggingFace",    modelName: "distilbert-claims", task: "classification",   endpoint: "https://api-inference.huggingface.co/models/distilbert-claims", inputColumn: "text", outputColumn: "label", paid: true, pricePerCall: "0.001" } },
    { kind: "model-node" as NodeKind, label: "Databricks Notebook",icon: Cpu,      desc: "Run /Workspace notebook as model", preset: { modelKind: "Databricks",   provider: "Databricks",     modelName: "fraud_scoring_v4",  notebookPath: "/Workspace/Insurance/Models/fraud_scoring_v4", task: "scoring", inputColumn: "policy", outputColumn: "fraud_score", paid: false, pricePerCall: "0.0006" } },
    { kind: "model-node" as NodeKind, label: "Upload Pickle (.pkl)", icon: Package, desc: "Insurer's own sklearn / xgb model · paid inference", preset: { modelKind: "Pickle",       provider: "Influxus Hosted", modelName: "insurer_model.pkl", pickleFile: "", task: "tabular-classification", inputColumn: "features", outputColumn: "score", paid: true,  pricePerCall: "0.002", hosted: true } },
    { kind: "model-node" as NodeKind, label: "Custom Container",   icon: Boxes,    desc: "Bring-your-own Docker image", preset: { modelKind: "Container",    provider: "Influxus Hosted", modelName: "byo-container",     task: "custom",           inputColumn: "payload",      outputColumn: "result",         paid: true,  pricePerCall: "0.003", hosted: true } },
  ],
};

const SECTIONS_BY_STAGE: Record<Stage, { title: string; items: LibItem[] }[]> = {
  ingest: [
    {
      title: "Sources",
      items: [
        { kind: "file-upload", label: "File Upload", icon: Upload, desc: "CSV, XLSX, PDF" },
        { kind: "api-connector", label: "API Connector", icon: Plug, desc: "REST endpoint" },
      ],
    },
    {
      title: "Cleaning",
      items: [
        { kind: "llm-cleaner", label: "LLM Data Cleaner", icon: Wand2, desc: "Natural-language rules" },
        { kind: "excel-parser", label: "Excel Parser", icon: FileSpreadsheet, desc: ".xlsx → typed columns" },
        { kind: "model-node", label: "OCR Engine", icon: ScanLine, desc: "PDF / image → text", preset: { modelKind: "OCR", provider: "AWS Textract", modelName: "textract-forms-v3", task: "ocr", inputColumn: "document_url", outputColumn: "extracted_text", paid: true, pricePerCall: "0.0015" } },
        { kind: "model-node", label: "Multi-Modal LLM", icon: Brain, desc: "Vision + text on claim photos", preset: { modelKind: "Multi-Modal", provider: "Lovable AI", modelName: "gemini-3-flash", task: "vision-language", inputColumn: "claim_photo", outputColumn: "damage_label", paid: true, pricePerCall: "0.004" } },
      ],
    },
  ],
  price: [
    {
      title: "Logic",
      items: [
        { kind: "logic-synthesis", label: "Logic Node", icon: FunctionSquare, desc: "NL · Pro-Code · Legacy Excel" },
        { kind: "documentation", label: "Documentation", icon: FileText, desc: "Auto-attached manifesto" },
      ],
    },
    {
      title: "Transforms",
      items: [
        { kind: "action", label: "Action", icon: Sparkles, desc: "AI · Code · Excel" },
      ],
    },
  ],
  portfolio: [
    {
      title: "Risk",
      items: [
        { kind: "risk-api", label: "Risk API", icon: Cloud, desc: "AIR · RiskModeller" },
        { kind: "concentration-guardrail", label: "Concentration Guardrail", icon: Shield, desc: "Exposure limits" },
      ],
    },
    {
      title: "Outputs",
      items: [
        { kind: "database", label: "Database", icon: Database, desc: "Write rows" },
        { kind: "api-output", label: "API Output", icon: Send, desc: "Publish endpoint" },
        { kind: "dashboard", label: "Dashboard", icon: MapIcon, desc: "Heatmap · EP · Triangles" },
      ],
    },
  ],
  journey: [
    {
      title: "1 · Ingest",
      items: [
        { kind: "file-upload", label: "File Upload", icon: Upload, desc: "CSV, XLSX, PDF" },
        { kind: "api-connector", label: "API Connector", icon: Plug, desc: "REST endpoint" },
        { kind: "llm-cleaner", label: "LLM Cleaner", icon: Wand2, desc: "NL cleaning rules" },
        { kind: "excel-parser", label: "Excel Parser", icon: FileSpreadsheet, desc: ".xlsx → typed columns" },
      ],
    },
    {
      title: "2 · Price",
      items: [
        { kind: "logic-synthesis", label: "Logic Node", icon: FunctionSquare, desc: "NL · Reference · Excel" },
        { kind: "documentation", label: "Documentation", icon: FileText, desc: "Logic Manifesto" },
      ],
    },
    {
      title: "3 · Portfolio",
      items: [
        { kind: "risk-api", label: "Risk API", icon: Cloud, desc: "AIR · RiskModeller" },
        { kind: "concentration-guardrail", label: "Guardrail", icon: Shield, desc: "Exposure limits" },
        { kind: "dashboard", label: "Dashboard", icon: MapIcon, desc: "Heatmap · EP · Triangles" },
        { kind: "api-output", label: "API Output", icon: Send, desc: "Bind / Publish" },
      ],
    },
  ],
};

export function NodeLibrary({ stage }: { stage: Stage }) {
  const onDragStart = (e: React.DragEvent, item: LibItem) => {
    e.dataTransfer.setData("application/insureflow-node", item.kind);
    e.dataTransfer.setData(
      "application/insureflow-preset",
      JSON.stringify({ label: item.label, preset: item.preset ?? {} }),
    );
    e.dataTransfer.effectAllowed = "move";
  };
  const cfg = STAGES[stage];
  const Icon = cfg.icon;
  const sections = [...SECTIONS_BY_STAGE[stage], MODELS_SECTION, PLATFORM_SECTION, CODE_SECTION, VIZ_SECTION];

  return (
    <aside className="w-64 shrink-0 border-r bg-sidebar h-full flex flex-col relative overflow-hidden">
      {/* Animated stage gradient backdrop */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={cn("absolute inset-0 pointer-events-none bg-gradient-to-b opacity-80 dark:opacity-30", cfg.gradient)}
        />
      </AnimatePresence>

      <div className={cn("relative px-4 py-3 border-b flex items-center gap-2 transition-colors duration-500", cfg.border)}>
        <motion.div
          key={stage + "-icon"}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          className={cn("size-7 rounded-md flex items-center justify-center text-white shadow-sm", cfg.bgStrong)}
        >
          <Icon className="size-4" />
        </motion.div>
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Stage {cfg.number}</div>
          <h2 className={cn("text-sm font-semibold leading-tight transition-colors duration-500", cfg.accent)}>{cfg.label} Library</h2>
        </div>
      </div>
      <div className="relative flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {sections.map((section) => (
          <details key={section.title} open className="group rounded-lg">
            <summary className={cn(
              "flex items-center gap-1.5 cursor-pointer select-none px-1.5 py-1 rounded-md hover:bg-card/60 transition-colors",
            )}>
              <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform group-open:rotate-0 -rotate-90", cfg.accent)} />
              <span className={cn("text-[11px] font-semibold uppercase tracking-wider", cfg.accent)}>
                {section.title}
              </span>
              <span className="ml-auto text-[10px] text-muted-foreground bg-muted/60 rounded-full px-1.5 py-0.5">
                {section.items.length}
              </span>
            </summary>
            <div className="space-y-1.5 mt-1.5 mb-2 pl-1">
              {section.items.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={`${item.kind}-${item.label}`}
                    draggable
                    onDragStart={(e) => onDragStart(e, item)}
                    className="group/item flex items-center gap-2.5 rounded-lg border bg-card/80 backdrop-blur px-2.5 py-2 cursor-grab active:cursor-grabbing hover:border-primary/50 hover:shadow-sm transition-all"
                  >
                    <div className={cn("size-8 rounded-md flex items-center justify-center", cfg.bgSoft)}>
                      <ItemIcon className={cn("size-4", cfg.accent)} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium leading-tight">{item.label}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{item.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        ))}
      </div>
      <div className="relative px-4 py-3 border-t text-[11px] text-muted-foreground flex items-center gap-1.5 bg-card/40 backdrop-blur-sm">
        <Workflow className="size-3" /> Drag nodes onto the canvas
      </div>
    </aside>
  );
}
