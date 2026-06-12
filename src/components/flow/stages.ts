import { Waves, Sigma, Globe2, Route as RouteIcon } from "lucide-react";
import type { NodeKind } from "./PipelineNode";

export type Stage = "ingest" | "price" | "portfolio" | "journey";
export type Mode = "workflow" | "architect";

export const STAGES: Record<Stage, {
  id: Stage;
  label: string;
  number: string;
  icon: React.ComponentType<{ className?: string }>;
  // tailwind tints
  accent: string;       // text accent
  bgSoft: string;       // soft bg
  bgStrong: string;     // pill/button bg
  ring: string;         // ring color class
  gradient: string;     // header gradient
  border: string;
  description: string;
  nodes: NodeKind[];
}> = {
  ingest: {
    id: "ingest",
    label: "Ingest",
    number: "1",
    icon: Waves,
    accent: "text-cyan-700",
    bgSoft: "bg-cyan-50",
    bgStrong: "bg-gradient-to-r from-sky-500 to-cyan-500 text-white",
    ring: "ring-cyan-400",
    gradient: "from-sky-50 via-cyan-50 to-white",
    border: "border-cyan-200",
    description: "Connect, parse and clean raw data sources.",
    nodes: ["file-upload", "api-connector", "llm-cleaner", "excel-parser"],
  },
  price: {
    id: "price",
    label: "Price",
    number: "2",
    icon: Sigma,
    accent: "text-indigo-700",
    bgSoft: "bg-indigo-50",
    bgStrong: "bg-gradient-to-r from-indigo-500 to-violet-600 text-white",
    ring: "ring-indigo-400",
    gradient: "from-indigo-50 via-violet-50 to-white",
    border: "border-indigo-200",
    description: "Author actuarial logic — NL, code or legacy Excel.",
    nodes: ["logic-synthesis", "documentation", "action"],
  },
  portfolio: {
    id: "portfolio",
    label: "Portfolio",
    number: "3",
    icon: Globe2,
    accent: "text-emerald-700",
    bgSoft: "bg-emerald-50",
    bgStrong: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white",
    ring: "ring-emerald-400",
    gradient: "from-emerald-50 via-teal-50 to-white",
    border: "border-emerald-200",
    description: "Aggregate risk, enforce guardrails, visualize the book.",
    nodes: ["risk-api", "concentration-guardrail", "database", "api-output", "dashboard"],
  },
  journey: {
    id: "journey",
    label: "End-to-End",
    number: "↻",
    icon: RouteIcon,
    accent: "text-slate-800",
    bgSoft: "bg-slate-100",
    bgStrong: "bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 text-white",
    ring: "ring-indigo-400",
    gradient: "from-sky-50 via-indigo-50 to-emerald-50",
    border: "border-indigo-200",
    description: "The full underwriter journey — Ingest → Price → Portfolio on one canvas.",
    nodes: [
      "file-upload", "api-connector", "llm-cleaner", "excel-parser",
      "data-platform", "code-node",
      "logic-synthesis", "documentation",
      "risk-api", "concentration-guardrail", "dashboard", "database", "api-output",
    ],
  },
};
