import {
  Background, BackgroundVariant, Controls, MiniMap, ReactFlow,
  ReactFlowProvider, addEdge, applyNodeChanges, applyEdgeChanges, useReactFlow,
  type Connection, type Edge, type EdgeChange, type Node, type NodeChange, type NodeMouseHandler,
  MarkerType,
} from "reactflow";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { PipelineNode, type NodeKind, type PipelineNodeData, type RunStatus } from "./PipelineNode";
import { NodeLibrary } from "./NodeLibrary";
import { PropertyPanel } from "./PropertyPanel";
import { PublishDialog } from "./PublishDialog";
import { DashboardOverlay } from "./DashboardOverlay";
import { ExportDialog } from "./ExportDialog";
import { STAGES, type Stage, type Mode } from "./stages";
import { Button } from "@/components/ui/button";
import {
  Play, Rocket, Loader2, CheckCircle2, Code2, Sparkles, FileDown, Waves, Moon, Sun, Share2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULTS: Record<NodeKind, { label: string; config: Record<string, any> }> = {
  "file-upload":   { label: "File Upload", config: {} },
  "api-connector": { label: "API Connector", config: { method: "GET" } },
  "llm-cleaner":   { label: "LLM Cleaner", config: { prompt: "" } },
  "excel-parser":  { label: "Excel Parser", config: {} },
  action:          { label: "Action", config: { mode: "AI" } },
  "logic-synthesis": { label: "Logic Node", config: { synthMode: "pure" } },
  documentation:   { label: "Documentation", config: { title: "Logic Manifesto" } },
  "risk-api":      { label: "Risk API", config: { provider: "AIR Worldwide", peril: "US Hurricane" } },
  "concentration-guardrail": { label: "Concentration Guardrail", config: { rule: "Max Florida Exposure ≤ 25%", onBreach: "Flag" } },
  database:        { label: "Database", config: { dbType: "Postgres", table: "policies" } },
  "api-output":    { label: "API Output", config: { endpoint: "/api/output", auth: "Bearer Token" } },
  dashboard:       { label: "Portfolio Dashboard", config: { title: "Hurricane Season 2026" } },
  "data-platform": { label: "Snowflake", config: { platform: "Snowflake", account: "", warehouse: "ACTUARIAL_WH", database: "RISK_DB", object: "policies_priced", mode: "read", query: "SELECT * FROM policies_priced LIMIT 1000" } },
  "code-node":     { label: "Ad-hoc Code", config: { lang: "python", authoring: "code", prompt: "", code: "import pandas as pd\n\ndef step(df):\n    # ad-hoc transform\n    df['premium_usd'] = df['premium'] * 1.0\n    return df\n" } },
  "visualization": { label: "Power BI Report", config: { target: "Power BI", chartType: "dashboard", workspace: "", dataset: "policies_priced", embedMode: "iframe", title: "Underwriting Overview" } },
  "model-node":    { label: "Model · Inference", config: { modelKind: "ML Cloud", provider: "AWS SageMaker", modelName: "claims-severity-xgb", endpoint: "", task: "tabular-regression", inputColumn: "document", outputColumn: "prediction", paid: false, pricePerCall: "0.002", apiKey: "" } },
};

const INITIAL: Record<Stage, { nodes: Node<PipelineNodeData>[]; edges: Edge[] }> = {
  // ───────────────────────── STAGE 1 · INGEST ─────────────────────────
  // Showcase: file + API + native data platform + OCR model + multi-modal model + LLM cleaner + ad-hoc code
  ingest: {
    nodes: [
      { id: "i1", type: "pipeline", position: { x:   40, y:  40 }, data: { label: "Claims CSV",            kind: "file-upload",   config: { fileName: "claims_q3.csv" } } },
      { id: "i2", type: "pipeline", position: { x:   40, y: 180 }, data: { label: "Bordereau API",         kind: "api-connector", config: { url: "https://api.broker.io/bordereau", method: "GET" } } },
      { id: "i3", type: "pipeline", position: { x:   40, y: 320 }, data: { label: "Snowflake · Policies",  kind: "data-platform", config: { platform: "Snowflake", account: "acme-uw", warehouse: "ACTUARIAL_WH", database: "RISK_DB", object: "policies_inforce", mode: "read", query: "SELECT * FROM policies_inforce" } } },
      { id: "i4", type: "pipeline", position: { x:   40, y: 460 }, data: { label: "Claim Photos (S3)",     kind: "file-upload",   config: { fileName: "claim_photos/*.jpg" } } },

      { id: "i5", type: "pipeline", position: { x:  360, y:  60 }, data: { label: "OCR · Loss Run PDFs",   kind: "model-node",    config: { modelKind: "OCR",         provider: "AWS Textract",   modelName: "textract-forms-v3", task: "form-extraction",  inputColumn: "document_url", outputColumn: "loss_table",     paid: true,  pricePerCall: "0.0015" } } },
      { id: "i6", type: "pipeline", position: { x:  360, y: 220 }, data: { label: "LLM · Standardize",     kind: "llm-cleaner",   config: { prompt: "Standardize US addresses; map insurer-specific peril codes to ISO; flag duplicates across CSV + API + Snowflake." } } },
      { id: "i7", type: "pipeline", position: { x:  360, y: 380 }, data: { label: "Multi-Modal · Damage",  kind: "model-node",    config: { modelKind: "Multi-Modal", provider: "Lovable AI",     modelName: "gemini-3-flash",    task: "vision-language",  inputColumn: "claim_photo",  outputColumn: "damage_severity", paid: true, pricePerCall: "0.004" } } },
      { id: "i8", type: "pipeline", position: { x:  360, y: 520 }, data: { label: "Python · Dedup join",   kind: "code-node",     config: { lang: "python", authoring: "code", code: "def step(dfs):\n    return (dfs['csv']\n        .merge(dfs['api'], on='policy_id', how='outer')\n        .merge(dfs['snowflake'], on='policy_id', how='left')\n        .drop_duplicates('policy_id'))\n" } } },

      { id: "i9", type: "pipeline", position: { x:  700, y: 280 }, data: { label: "Curated Submissions",   kind: "excel-parser",  config: { excelName: "submissions_curated.xlsx", sheet: "Submissions" } } },
    ],
    edges: [
      { id: "ie1", source: "i1", target: "i6", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie2", source: "i2", target: "i6", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie3", source: "i3", target: "i8", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie4", source: "i1", target: "i5", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie5", source: "i4", target: "i7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie6", source: "i5", target: "i9", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie7", source: "i6", target: "i9", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie8", source: "i7", target: "i9", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "ie9", source: "i8", target: "i9", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
    ],
  },

  // ───────────────────────── STAGE 2 · PRICE ─────────────────────────
  // Showcase: 3 logic-synthesis modes (NL / Reference / Excel) + ML model + SQL code + auto-documentation
  price: {
    nodes: [
      { id: "p1",  type: "pipeline", position: { x:   40, y: 220 }, data: { label: "Curated Submissions",   kind: "file-upload",     config: { fileName: "submissions_curated.parquet" } } },

      { id: "p2",  type: "pipeline", position: { x:  340, y:  40 }, data: { label: "Burning Cost (NL)",     kind: "logic-synthesis", config: { synthMode: "pure",      nlPrompt: "Compute burning cost as frequency × severity × (1 + trend). Cap at 95th percentile." } } },
      { id: "p3",  type: "pipeline", position: { x:  340, y: 180 }, data: { label: "Gold-Std GLM (Ref)",    kind: "logic-synthesis", config: { synthMode: "reference", referenceId: "glm-property-v4", refPrompt: "Use firm's Gold Standard property GLM." } } },
      { id: "p4",  type: "pipeline", position: { x:  340, y: 320 }, data: { label: "Severity ML",           kind: "model-node",      config: { modelKind: "ML Cloud", provider: "AWS SageMaker", modelName: "claims-severity-xgb", endpoint: "claims-severity-prod", task: "tabular-regression", inputColumn: "features", outputColumn: "pred_severity", paid: false, pricePerCall: "0.0008" } } },
      { id: "p5",  type: "pipeline", position: { x:  340, y: 460 }, data: { label: "Final Margin (Excel)",  kind: "logic-synthesis", config: { synthMode: "excel",     excelName: "Final_Margin_Calculator.xlsx", outputCell: "K42" } } },
      { id: "p6",  type: "pipeline", position: { x:  340, y: 600 }, data: { label: "SQL · Tier Lookup",     kind: "code-node",       config: { lang: "sql", authoring: "code", code: "SELECT p.*, t.tier_factor\nFROM priced p\nLEFT JOIN rating_tiers t\n  ON p.state = t.state AND p.peril = t.peril;" } } },

      { id: "p7",  type: "pipeline", position: { x:  700, y: 280 }, data: { label: "Combined Premium",      kind: "action",          config: { mode: "AI" } } },
      { id: "p8",  type: "pipeline", position: { x: 1020, y: 280 }, data: { label: "Pricing Manifesto",     kind: "documentation",   config: { title: "Pricing v4 · Audit Pack" } } },
    ],
    edges: [
      { id: "pe1", source: "p1", target: "p2", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe2", source: "p1", target: "p3", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe3", source: "p1", target: "p4", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe4", source: "p1", target: "p5", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe5", source: "p1", target: "p6", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe6", source: "p2", target: "p7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe7", source: "p3", target: "p7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe8", source: "p4", target: "p7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe9", source: "p5", target: "p7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe10",source: "p6", target: "p7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "pe11",source: "p7", target: "p8", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
    ],
  },

  // ─────────────────────── STAGE 3 · PORTFOLIO ───────────────────────
  // Showcase: Risk API + Guardrail + Databricks fraud model + BI visualization + Dashboard + DB + API output
  portfolio: {
    nodes: [
      { id: "f1", type: "pipeline", position: { x:  40, y: 240 }, data: { label: "Priced Policies",       kind: "file-upload",            config: { fileName: "policies_priced.parquet" } } },

      { id: "f2", type: "pipeline", position: { x: 340, y:  40 }, data: { label: "AIR Cat Model",         kind: "risk-api",               config: { provider: "AIR Worldwide", peril: "US Hurricane" } } },
      { id: "f3", type: "pipeline", position: { x: 340, y: 180 }, data: { label: "FL Concentration",      kind: "concentration-guardrail",config: { rule: "Max Florida TIV ≤ 25%", onBreach: "Flag" } } },
      { id: "f4", type: "pipeline", position: { x: 340, y: 320 }, data: { label: "Databricks · Fraud",    kind: "model-node",             config: { modelKind: "Databricks", provider: "Databricks", modelName: "fraud_scoring_v4", notebookPath: "/Workspace/Insurance/Models/fraud_scoring_v4", cluster: "ml-serving-cluster", task: "scoring", inputColumn: "policy", outputColumn: "fraud_score", paid: false, pricePerCall: "0.0006" } } },
      { id: "f5", type: "pipeline", position: { x: 340, y: 460 }, data: { label: "Insurer Pickle Model",  kind: "model-node",             config: { modelKind: "Pickle", provider: "Influxus Hosted", modelName: "retention_v2.pkl", pickleFile: "retention_v2.pkl", task: "tabular-classification", inputColumn: "features", outputColumn: "retention_prob", paid: true, pricePerCall: "0.002", hosted: true } } },

      { id: "f6", type: "pipeline", position: { x: 700, y:  80 }, data: { label: "Power BI · Exec View",  kind: "visualization",          config: { target: "Power BI", chartType: "dashboard", workspace: "Underwriting", dataset: "policies_priced", embedMode: "iframe", title: "2026 Season Overview" } } },
      { id: "f7", type: "pipeline", position: { x: 700, y: 240 }, data: { label: "Geo Dashboard",         kind: "dashboard",              config: { title: "Hurricane Season 2026" } } },
      { id: "f8", type: "pipeline", position: { x: 700, y: 400 }, data: { label: "Portfolio DB",          kind: "database",               config: { dbType: "Postgres", table: "portfolio_2026" } } },
      { id: "f9", type: "pipeline", position: { x: 700, y: 540 }, data: { label: "Bind API",              kind: "api-output",             config: { endpoint: "/api/v1/bind", auth: "Bearer Token" } } },
    ],
    edges: [
      { id: "fe1", source: "f1", target: "f2", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe2", source: "f1", target: "f3", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe3", source: "f1", target: "f4", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe4", source: "f1", target: "f5", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe5", source: "f2", target: "f6", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe6", source: "f2", target: "f7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe7", source: "f3", target: "f7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe8", source: "f4", target: "f7", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe9", source: "f5", target: "f8", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe10",source: "f4", target: "f8", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe11",source: "f7", target: "f9", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "fe12",source: "f8", target: "f9", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
    ],
  },

  // ───────────────── JOURNEY · End-to-end story ─────────────────
  // Three stages linked together: every stage's hallmark capabilities flow into the next.
  journey: {
    nodes: [
      // Stage 1 — Ingest
      { id: "j1",  type: "pipeline", position: { x:   20, y:  60 }, data: { label: "Claims CSV",          kind: "file-upload",   config: { fileName: "claims_q3.csv" } } },
      { id: "j2",  type: "pipeline", position: { x:   20, y: 220 }, data: { label: "Bordereau API",       kind: "api-connector", config: { url: "https://api.broker.io/bordereau", method: "GET" } } },
      { id: "j3",  type: "pipeline", position: { x:   20, y: 380 }, data: { label: "Snowflake · Policies",kind: "data-platform", config: { platform: "Snowflake", warehouse: "ACTUARIAL_WH", database: "RISK_DB", object: "policies_inforce" } } },
      { id: "j4",  type: "pipeline", position: { x:   20, y: 540 }, data: { label: "Claim Photos",        kind: "file-upload",   config: { fileName: "claim_photos/*.jpg" } } },

      { id: "j5",  type: "pipeline", position: { x:  320, y: 100 }, data: { label: "OCR · Loss Runs",     kind: "model-node",    config: { modelKind: "OCR",         provider: "AWS Textract", modelName: "textract-forms-v3", task: "form-extraction", inputColumn: "document_url", outputColumn: "loss_table", paid: true, pricePerCall: "0.0015" } } },
      { id: "j6",  type: "pipeline", position: { x:  320, y: 300 }, data: { label: "LLM · Standardize",   kind: "llm-cleaner",   config: { prompt: "Standardize addresses, map peril codes to ISO, dedupe across sources." } } },
      { id: "j7",  type: "pipeline", position: { x:  320, y: 500 }, data: { label: "Multi-Modal · Damage",kind: "model-node",    config: { modelKind: "Multi-Modal", provider: "Lovable AI",   modelName: "gemini-3-flash",    task: "vision-language", inputColumn: "claim_photo",  outputColumn: "damage_severity", paid: true, pricePerCall: "0.004" } } },

      { id: "j8",  type: "pipeline", position: { x:  620, y: 300 }, data: { label: "Curated Submissions", kind: "excel-parser",  config: { excelName: "submissions_curated.xlsx", sheet: "Submissions" } } },

      // Stage 2 — Price
      { id: "j9",  type: "pipeline", position: { x:  920, y:  60 }, data: { label: "Burning Cost (NL)",   kind: "logic-synthesis", config: { synthMode: "pure",      nlPrompt: "Burning cost = frequency × severity × (1 + trend). Cap at p95." } } },
      { id: "j10", type: "pipeline", position: { x:  920, y: 200 }, data: { label: "Gold-Std GLM (Ref)",  kind: "logic-synthesis", config: { synthMode: "reference", referenceId: "glm-property-v4", refPrompt: "Use firm's Gold Standard property GLM." } } },
      { id: "j11", type: "pipeline", position: { x:  920, y: 340 }, data: { label: "Severity ML",         kind: "model-node",      config: { modelKind: "ML Cloud", provider: "AWS SageMaker", modelName: "claims-severity-xgb", endpoint: "claims-severity-prod", task: "tabular-regression", inputColumn: "features", outputColumn: "pred_severity", paid: false, pricePerCall: "0.0008" } } },
      { id: "j12", type: "pipeline", position: { x:  920, y: 480 }, data: { label: "Final Margin (Excel)",kind: "logic-synthesis", config: { synthMode: "excel",     excelName: "Final_Margin_Calculator.xlsx", outputCell: "K42" } } },

      { id: "j13", type: "pipeline", position: { x: 1240, y: 240 }, data: { label: "Combined Premium",    kind: "action",         config: { mode: "AI" } } },
      { id: "j14", type: "pipeline", position: { x: 1240, y: 400 }, data: { label: "Pricing Manifesto",   kind: "documentation",  config: { title: "Pricing v4 · Audit" } } },

      // Stage 3 — Portfolio
      { id: "j15", type: "pipeline", position: { x: 1560, y:  60 }, data: { label: "AIR Cat Model",       kind: "risk-api",                config: { provider: "AIR Worldwide", peril: "US Hurricane" } } },
      { id: "j16", type: "pipeline", position: { x: 1560, y: 200 }, data: { label: "FL Concentration",    kind: "concentration-guardrail", config: { rule: "Max Florida TIV ≤ 25%", onBreach: "Flag" } } },
      { id: "j17", type: "pipeline", position: { x: 1560, y: 340 }, data: { label: "Databricks · Fraud",  kind: "model-node",              config: { modelKind: "Databricks", provider: "Databricks", modelName: "fraud_scoring_v4", notebookPath: "/Workspace/Insurance/Models/fraud_scoring_v4", cluster: "ml-serving-cluster", task: "scoring", inputColumn: "policy", outputColumn: "fraud_score", paid: false, pricePerCall: "0.0006" } } },
      { id: "j18", type: "pipeline", position: { x: 1560, y: 480 }, data: { label: "Retention Pickle",    kind: "model-node",              config: { modelKind: "Pickle", provider: "Influxus Hosted", modelName: "retention_v2.pkl", pickleFile: "retention_v2.pkl", task: "tabular-classification", inputColumn: "features", outputColumn: "retention_prob", paid: true, pricePerCall: "0.002", hosted: true } } },

      { id: "j19", type: "pipeline", position: { x: 1880, y:  80 }, data: { label: "Power BI · Exec",     kind: "visualization",  config: { target: "Power BI", chartType: "dashboard", workspace: "Underwriting", dataset: "policies_priced", embedMode: "iframe", title: "2026 Season" } } },
      { id: "j20", type: "pipeline", position: { x: 1880, y: 240 }, data: { label: "Geo Dashboard",       kind: "dashboard",      config: { title: "Hurricane Season 2026" } } },
      { id: "j21", type: "pipeline", position: { x: 1880, y: 400 }, data: { label: "Portfolio DB",        kind: "database",       config: { dbType: "Postgres", table: "portfolio_2026" } } },
      { id: "j22", type: "pipeline", position: { x: 1880, y: 560 }, data: { label: "Bind API",            kind: "api-output",     config: { endpoint: "/api/v1/bind", auth: "Bearer Token" } } },
    ],
    edges: [
      // Ingest fan-in
      { id: "je1",  source: "j1",  target: "j5",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je2",  source: "j1",  target: "j6",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je3",  source: "j2",  target: "j6",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je4",  source: "j3",  target: "j6",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je5",  source: "j4",  target: "j7",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je6",  source: "j5",  target: "j8",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je7",  source: "j6",  target: "j8",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je8",  source: "j7",  target: "j8",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      // Hand-off Ingest → Price
      { id: "je9",  source: "j8",  target: "j9",  animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je10", source: "j8",  target: "j10", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je11", source: "j8",  target: "j11", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je12", source: "j8",  target: "j12", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      // Price fan-in
      { id: "je13", source: "j9",  target: "j13", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je14", source: "j10", target: "j13", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je15", source: "j11", target: "j13", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je16", source: "j12", target: "j13", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je17", source: "j13", target: "j14", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      // Hand-off Price → Portfolio
      { id: "je18", source: "j13", target: "j15", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je19", source: "j13", target: "j16", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je20", source: "j13", target: "j17", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je21", source: "j13", target: "j18", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      // Portfolio outputs
      { id: "je22", source: "j15", target: "j19", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je23", source: "j15", target: "j20", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je24", source: "j16", target: "j20", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je25", source: "j17", target: "j20", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je26", source: "j17", target: "j21", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je27", source: "j18", target: "j21", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je28", source: "j20", target: "j22", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      { id: "je29", source: "j21", target: "j22", animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
    ],
  },
};

function CanvasInner() {
  const nodeTypes = useMemo(() => ({ pipeline: PipelineNode }), []);
  const [stage, setStage] = useState<Stage>("ingest");
  const [mode, setMode] = useState<Mode>("workflow");
  const [stageState, setStageState] = useState(INITIAL);
  const [dark, setDark] = useState<boolean>(false);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.remove("dark");
    localStorage.removeItem("influxus-theme");
  }, []);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("influxus-theme", dark ? "dark" : "light");
  }, [dark]);

  const nodes = stageState[stage].nodes;
  const edges = stageState[stage].edges;
  const setNodes = useCallback(
    (updater: Node<PipelineNodeData>[] | ((n: Node<PipelineNodeData>[]) => Node<PipelineNodeData>[])) =>
      setStageState((s) => ({ ...s, [stage]: { ...s[stage], nodes: typeof updater === "function" ? (updater as any)(s[stage].nodes) : updater } })),
    [stage],
  );
  const setEdges = useCallback(
    (updater: Edge[] | ((e: Edge[]) => Edge[])) =>
      setStageState((s) => ({ ...s, [stage]: { ...s[stage], edges: typeof updater === "function" ? (updater as any)(s[stage].edges) : updater } })),
    [stage],
  );

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setStageState((s) => ({
      ...s,
      [stage]: { ...s[stage], nodes: applyNodeChanges(changes, s[stage].nodes) as Node<PipelineNodeData>[] },
    }));
  }, [stage]);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setStageState((s) => ({
      ...s,
      [stage]: { ...s[stage], edges: applyEdgeChanges(changes, s[stage].edges) },
    }));
  }, [stage]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [runStep, setRunStep] = useState(0);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [exportNodeId, setExportNodeId] = useState<string | null>(null);
  const [exportFlowOpen, setExportFlowOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const selected = nodes.find((n) => n.id === selectedId) ?? null;

  // Inject mode into every node's data so PipelineNode can theme accordingly
  const renderedNodes = useMemo(
    () => nodes.map((n) => ({ ...n, data: { ...n.data, mode } })),
    [nodes, mode],
  );

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) => addEdge({ ...params, animated: true, markerEnd: { type: MarkerType.ArrowClosed } }, eds)),
    [setEdges],
  );

  const handleNodeChanges = useCallback(
    (changes: NodeChange[]) => {
      onNodesChange(changes);
      const removed = changes.find((c) => c.type === "remove");
      if (removed && (removed as any).id === selectedId) setSelectedId(null);
    },
    [onNodesChange, selectedId],
  );

  const onNodeClick: NodeMouseHandler = (_e, node) => setSelectedId(node.id);
  const onPaneClick = () => setSelectedId(null);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData("application/insureflow-node") as NodeKind;
      if (!kind) return;
      const presetRaw = e.dataTransfer.getData("application/insureflow-preset");
      let presetLabel: string | undefined;
      let preset: Record<string, any> = {};
      if (presetRaw) {
        try { const p = JSON.parse(presetRaw); presetLabel = p.label; preset = p.preset ?? {}; } catch {}
      }
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const id = `n${Date.now()}`;
      const def = DEFAULTS[kind];
      setNodes((nds) => nds.concat({
        id, type: "pipeline", position,
        data: { label: presetLabel ?? def.label, kind, config: { ...def.config, ...preset } },
      }));
    },
    [screenToFlowPosition, setNodes],
  );

  const updateNode = useCallback(
    (id: string, patch: Partial<PipelineNodeData>) => {
      setNodes((nds) => nds.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)));
    },
    [setNodes],
  );

  // Close panel when switching stage
  useEffect(() => { setSelectedId(null); }, [stage]);

  const runPipeline = async () => {
    if (running) return;
    if (mode === "architect") {
      toast.success("Code generated", { description: "Python/R modules exported for all logic nodes." });
      return;
    }
    setRunning(true);
    setRunStep(0);
    const order = topoSort(nodes, edges);
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, status: "idle" as RunStatus } })));
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...n.data, status: "running" } } : n));
      setRunStep(i + 1);
      await new Promise((r) => setTimeout(r, 650));
      setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...n.data, status: "success" } } : n));
    }
    await new Promise((r) => setTimeout(r, 400));
    setRunning(false);
    toast.success("Pipeline run complete", { description: `${nodes.length} nodes executed in ${stage} stage.` });
    if (stage === "portfolio" && nodes.some((n) => n.data.kind === "dashboard")) {
      setTimeout(() => setDashboardOpen(true), 350);
    }
  };

  const totalSteps = nodes.length;
  const cfg = STAGES[stage];

  return (
    <div className="h-screen w-screen flex flex-col bg-background">
      {/* Top bar */}
      <header className="h-14 border-b bg-card flex items-center px-4 gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-gradient-to-br from-sky-500 via-indigo-500 to-emerald-500 flex items-center justify-center shadow-sm">
            <Waves className="size-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">Influxus</div>
            <div className="text-[11px] text-muted-foreground leading-tight">Insurance Data Platform</div>
          </div>
        </div>

        {/* Stage switcher */}
        <div className="mx-auto">
          <div className="inline-flex items-center rounded-xl border bg-muted/40 p-1">
            {(Object.values(STAGES)).map((s) => {
              const SIcon = s.icon;
              const active = stage === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setStage(s.id)}
                  className={cn(
                    "px-3.5 h-8 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all",
                    active ? cn(s.bgStrong, "shadow-sm") : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className={cn("text-[10px] font-bold rounded-full px-1.5", active ? "bg-white/25" : "bg-muted")}>{s.number}</span>
                  <SIcon className="size-3.5" />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode + actions */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border bg-muted/40 p-0.5">
            <button
              onClick={() => setMode("workflow")}
              className={cn("px-2.5 h-7 rounded-md text-[11px] font-medium flex items-center gap-1",
                mode === "workflow" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")}
            >
              <Sparkles className="size-3" /> Workflow
            </button>
            <button
              onClick={() => setMode("architect")}
              className={cn("px-2.5 h-7 rounded-md text-[11px] font-medium flex items-center gap-1",
                mode === "architect" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")}
            >
              <Code2 className="size-3" /> Architect
            </button>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle theme"
            className="size-8"
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>

          <Button variant="outline" size="sm" onClick={runPipeline} disabled={running}>
            {running ? <Loader2 className="size-4 mr-1.5 animate-spin" />
              : mode === "architect" ? <FileDown className="size-4 mr-1.5" />
              : <Play className="size-4 mr-1.5" />}
            {mode === "architect" ? "Generate Code" : "Run"}
          </Button>

          <Button size="sm" variant="outline" onClick={() => setExportFlowOpen(true)}>
            <Share2 className="size-4 mr-1.5" /> Export
          </Button>

          {mode === "workflow" ? (
            <Button size="sm" onClick={() => setPublishOpen(true)} className={cn(cfg.bgStrong, "border-0")}>
              <Rocket className="size-4 mr-1.5" /> Publish
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => toast.success("Logic exported", { description: "Python + R modules zipped." })}>
              <FileDown className="size-4 mr-1.5" /> Export Logic
            </Button>
          )}
        </div>
      </header>

      {/* Stage banner — animated theme transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={cn("h-9 border-b px-4 flex items-center gap-3 bg-gradient-to-r", cfg.gradient, cfg.border)}
        >
          <span className={cn("text-[11px] font-semibold uppercase tracking-wider", cfg.accent)}>
            Stage {cfg.number} · {cfg.label}
          </span>
          <span className="text-[11px] text-muted-foreground">{cfg.description}</span>
          <span className="ml-auto text-[11px] text-muted-foreground">
            {nodes.length} nodes · {edges.length} connections
          </span>
        </motion.div>
      </AnimatePresence>


      <div className="flex-1 flex min-h-0">
        <NodeLibrary stage={stage} />

        <div ref={wrapperRef} className="flex-1 relative overflow-hidden" onDragOver={onDragOver} onDrop={onDrop}>
          {/* Animated stage tint overlay */}
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className={cn(
                "absolute inset-0 pointer-events-none bg-gradient-to-br opacity-60 dark:opacity-25",
                cfg.gradient,
              )}
            />
          </AnimatePresence>

          <ReactFlow
            nodes={renderedNodes}
            edges={edges}
            onNodesChange={handleNodeChanges}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            proOptions={{ hideAttribution: true }}
            defaultEdgeOptions={{
              type: "default",
              animated: true,
              markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
            }}
            connectionLineType={"bezier" as any}
            connectionLineStyle={{ strokeWidth: 2, stroke: "var(--color-primary)" }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={22}
              size={1.3}
              color="currentColor"
              className="text-slate-300 dark:text-slate-700"
            />
            <Controls />
            <MiniMap
              pannable
              zoomable
              maskColor="color-mix(in oklab, var(--color-background) 70%, transparent)"
              nodeColor={() => "var(--color-primary)"}
            />
          </ReactFlow>


          {/* Run progress overlay */}
          <AnimatePresence>
            {running && (
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-card border rounded-xl shadow-xl px-5 py-3.5 min-w-[340px] flex items-center gap-3"
              >
                <Loader2 className="size-5 text-primary animate-spin" />
                <div className="flex-1">
                  <div className="text-sm font-medium">Executing {cfg.label} pipeline…</div>
                  <div className="text-xs text-muted-foreground">Step {runStep} of {totalSteps}</div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <motion.div className={cn("h-full", cfg.bgStrong)}
                      initial={{ width: 0 }}
                      animate={{ width: `${(runStep / Math.max(totalSteps, 1)) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
            {!running && nodes.every((n) => n.data.status === "success") && nodes.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="absolute top-4 left-1/2 -translate-x-1/2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full px-4 py-1.5 text-xs font-medium flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="size-4" /> Pipeline run complete
                {stage === "portfolio" && nodes.some((n) => n.data.kind === "dashboard") && (
                  <button onClick={() => setDashboardOpen(true)} className="ml-2 underline">Open dashboard</button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <PropertyPanel node={selected} mode={mode} onClose={() => setSelectedId(null)} onChange={updateNode} onExport={(id) => setExportNodeId(id)} />
      </div>

      <PublishDialog open={publishOpen} onOpenChange={setPublishOpen} />
      <AnimatePresence>
        {dashboardOpen && <DashboardOverlay open={dashboardOpen} onClose={() => setDashboardOpen(false)} />}
      </AnimatePresence>
      <ExportDialog
        open={exportFlowOpen || !!exportNodeId}
        onClose={() => { setExportFlowOpen(false); setExportNodeId(null); }}
        scope={
          exportNodeId && nodes.find((n) => n.id === exportNodeId)
            ? { kind: "node", node: nodes.find((n) => n.id === exportNodeId)! }
            : exportFlowOpen
              ? { kind: "flow", stage, nodes, edges }
              : null
        }
      />
    </div>
  );
}

function topoSort(nodes: Node[], edges: Edge[]): string[] {
  const indeg = new Map(nodes.map((n) => [n.id, 0]));
  const adj = new Map(nodes.map((n) => [n.id, [] as string[]]));
  edges.forEach((e) => {
    if (indeg.has(e.target)) indeg.set(e.target, (indeg.get(e.target) ?? 0) + 1);
    adj.get(e.source)?.push(e.target);
  });
  const queue = [...indeg.entries()].filter(([, d]) => d === 0).map(([k]) => k);
  const out: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    out.push(id);
    adj.get(id)?.forEach((t) => {
      indeg.set(t, (indeg.get(t) ?? 0) - 1);
      if (indeg.get(t) === 0) queue.push(t);
    });
  }
  nodes.forEach((n) => { if (!out.includes(n.id)) out.push(n.id); });
  return out;
}

export function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
