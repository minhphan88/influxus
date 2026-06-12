import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Wand2, BookMarked, FileSpreadsheet, Sparkles, ShieldCheck, FileText,
  Sigma, ListTree, Loader2, CheckCircle2, Code2, Download,
  Upload, FileCode2, Trash2, Library, Plus,
} from "lucide-react";

type Props = {
  config: Record<string, any>;
  setConfig: (p: Record<string, any>) => void;
};

type Manifesto = {
  formula: string; // LaTeX-ish
  summary: string;
  code: string;
  dependencies: { columns: string[]; nodes: string[] };
};

type RefKind = "python" | "r" | "vba" | "excel";

type CustomModule = {
  id: string;
  name: string;
  kind: RefKind;
  size?: string;
  badge: string; // "Gold Standard" | "Team Library" | "Personal"
};

const REFERENCE_LIBRARY = [
  { id: "glm-base", label: "GLM_Base_Model", kind: "python" as RefKind, badge: "Gold Standard" },
  { id: "freq-sev", label: "Frequency × Severity (Poisson + Gamma)", kind: "python" as RefKind, badge: "Gold Standard" },
  { id: "ibnr-chain", label: "Chain-Ladder IBNR", kind: "r" as RefKind, badge: "Gold Standard" },
  { id: "credibility", label: "Bühlmann Credibility Weighting", kind: "python" as RefKind, badge: "Team Library" },
  { id: "legacy-vba", label: "Legacy_Reinsurance_Pricer (VBA)", kind: "vba" as RefKind, badge: "Migrated" },
];

const REF_KIND_META: Record<RefKind, { label: string; ext: string; cls: string }> = {
  python: { label: "Python", ext: ".py / .pkl", cls: "bg-sky-50 text-sky-800 border-sky-200" },
  r:      { label: "R",      ext: ".R / .rds",  cls: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  vba:    { label: "VBA",    ext: ".bas / .xlsm", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  excel:  { label: "Excel",  ext: ".xlsx",     cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
};

export function LogicSynthesisEditor({ config, setConfig }: Props) {
  const synthMode: "pure" | "reference" | "excel" = config.synthMode ?? "pure";
  const manifesto: Manifesto | undefined = config.manifesto;
  const [generating, setGenerating] = useState(false);

  const generate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 900));
    const m = buildManifesto(synthMode, config);
    setConfig({ manifesto: m });
    setGenerating(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-gradient-to-br from-amber-50 to-rose-50/40 p-3">
        <div className="flex items-center gap-2 text-amber-900">
          <Sparkles className="size-4" />
          <div className="text-xs font-semibold uppercase tracking-wider">Logic Synthesis</div>
        </div>
        <p className="text-[12px] text-amber-900/80 mt-1 leading-relaxed">
          Author actuarial logic in your preferred mode. Every synthesis is paired with a
          machine-generated Logic Manifesto for audit.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Synthesis mode</Label>
        <Tabs value={synthMode} onValueChange={(v) => setConfig({ synthMode: v, manifesto: undefined })}>
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="pure" className="text-xs"><Wand2 className="size-3.5 mr-1" />Pure NL</TabsTrigger>
            <TabsTrigger value="reference" className="text-xs"><BookMarked className="size-3.5 mr-1" />Reference</TabsTrigger>
            <TabsTrigger value="excel" className="text-xs"><FileSpreadsheet className="size-3.5 mr-1" />Excel</TabsTrigger>
          </TabsList>

          <TabsContent value="pure" className="mt-4 space-y-2">
            <Label className="text-xs">Describe the math</Label>
            <Textarea
              rows={6}
              placeholder="e.g. Calculate the Burning Cost by multiplying historical loss frequency by average severity, then apply a 5% inflation trend factor."
              value={config.nlPrompt ?? ""}
              onChange={(e) => setConfig({ nlPrompt: e.target.value })}
              className="resize-none"
            />
            <p className="text-[11px] text-muted-foreground">
              The engine compiles plain English into a typed Python function.
            </p>
          </TabsContent>

          <TabsContent value="reference" className="mt-4 space-y-3">
            <ReferenceLibraryPicker config={config} setConfig={setConfig} />
            <div className="space-y-1.5">
              <Label className="text-xs">Extension instructions</Label>
              <Textarea
                rows={4}
                placeholder="e.g. Add a new layer that adjusts premium based on the Property_Age variable."
                value={config.refPrompt ?? ""}
                onChange={(e) => setConfig({ refPrompt: e.target.value })}
                className="resize-none"
              />
            </div>
            <div className="rounded-md border bg-muted/40 p-2 text-[11px] text-muted-foreground flex items-center gap-1.5">
              <BookMarked className="size-3.5" />
              Engine reads the module's source (Python · R · VBA · Excel) and weaves new logic in-place.
            </div>
          </TabsContent>


          <TabsContent value="excel" className="mt-4 space-y-3">
            <div className="rounded-lg border-2 border-dashed p-5 text-center hover:border-amber-500/60 hover:bg-amber-50/40 transition-colors cursor-pointer">
              <FileSpreadsheet className="size-6 mx-auto mb-2 text-emerald-600" />
              <div className="text-sm font-medium">
                {config.excelName ?? "Upload legacy .xlsx pricing sheet"}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                Cell formulas, dependencies & named ranges will be parsed
              </div>
            </div>
            <Input
              placeholder="Output cell (e.g. K42)"
              value={config.outputCell ?? ""}
              onChange={(e) => setConfig({ outputCell: e.target.value })}
            />
            <div className="rounded-md border bg-muted/40 p-2 text-[11px] text-muted-foreground">
              Migrates spreadsheet risk into structured Python — without manual rewriting.
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Button
        onClick={generate}
        disabled={generating}
        className="w-full bg-gradient-to-r from-amber-500 to-rose-500 hover:opacity-90"
      >
        {generating ? (
          <><Loader2 className="size-4 mr-2 animate-spin" /> Synthesizing…</>
        ) : (
          <><Sparkles className="size-4 mr-2" /> {manifesto ? "Re-synthesize" : "Synthesize logic"}</>
        )}
      </Button>

      <AnimatePresence>
        {manifesto && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border bg-card overflow-hidden"
          >
            <div className="px-3 py-2 border-b bg-gradient-to-r from-emerald-50 to-sky-50 flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-700" />
              <div className="flex-1">
                <div className="text-[11px] uppercase tracking-wider text-emerald-800 font-semibold">
                  Logic Manifesto
                </div>
                <div className="text-[11px] text-emerald-700/80">Auto-generated audit trail</div>
              </div>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </div>

            <div className="p-3 space-y-3">
              <Section icon={Sigma} title="Mathematical Formula">
                <div className="rounded-md bg-slate-50 border px-3 py-3 text-center font-serif text-[14px] text-slate-800 leading-relaxed">
                  {manifesto.formula}
                </div>
              </Section>

              <Section icon={FileText} title="Plain-English Summary">
                <p className="text-[12.5px] text-foreground/90 leading-relaxed">
                  {manifesto.summary}
                </p>
              </Section>

              <Section icon={Code2} title="Generated Python (commented)">
                <pre className="rounded-md bg-slate-950 text-slate-100 p-3 text-[11.5px] font-mono overflow-x-auto leading-relaxed">
{manifesto.code}
                </pre>
              </Section>

              <Section icon={ListTree} title="Dependency Map">
                <div className="space-y-2">
                  <DepRow label="Data columns" items={manifesto.dependencies.columns} tone="sky" />
                  <DepRow label="Upstream nodes" items={manifesto.dependencies.nodes} tone="indigo" />
                </div>
              </Section>

              <Button variant="outline" size="sm" className="w-full">
                <Download className="size-4 mr-2" /> Export Documentation (PDF)
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({
  icon: Icon, title, children,
}: { icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3.5" /> {title}
      </div>
      {children}
    </div>
  );
}

function ReferenceLibraryPicker({
  config, setConfig,
}: { config: Record<string, any>; setConfig: (p: Record<string, any>) => void }) {
  const custom: CustomModule[] = config.customModules ?? [];
  const selectedId: string = config.referenceId ?? "glm-base";
  const all: { id: string; label: string; kind: RefKind; badge: string; custom?: boolean }[] = [
    ...REFERENCE_LIBRARY.map((r) => ({ ...r })),
    ...custom.map((c) => ({ id: c.id, label: c.name, kind: c.kind, badge: c.badge, custom: true })),
  ];

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const kind: RefKind =
      ext === "py" || ext === "pkl" || ext === "ipynb" ? "python" :
      ext === "r" || ext === "rds" ? "r" :
      ext === "bas" || ext === "xlsm" || ext === "cls" ? "vba" :
      "excel";
    const id = `cm_${Date.now()}`;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const mod: CustomModule = {
      id, name: file.name, kind,
      size: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      badge: "Personal",
    };
    setConfig({ customModules: [...custom, mod], referenceId: id });
    e.target.value = "";
  };

  const removeCustom = (id: string) => {
    const next = custom.filter((c) => c.id !== id);
    setConfig({
      customModules: next,
      referenceId: selectedId === id ? "glm-base" : selectedId,
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs flex items-center gap-1.5"><Library className="size-3.5" /> Reference modules</Label>
        <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] text-amber-700 hover:text-amber-900 font-medium">
          <Plus className="size-3.5" /> Upload
          <input
            type="file"
            className="hidden"
            accept=".py,.pkl,.ipynb,.r,.R,.rds,.bas,.xlsm,.cls,.xlsx,.xls"
            onChange={onUpload}
          />
        </label>
      </div>

      <div className="rounded-lg border bg-card divide-y max-h-[240px] overflow-y-auto">
        {all.map((m) => {
          const meta = REF_KIND_META[m.kind];
          const active = selectedId === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setConfig({ referenceId: m.id })}
              className={`w-full text-left px-2.5 py-2 flex items-center gap-2 hover:bg-muted/50 transition-colors ${active ? "bg-amber-50/60" : ""}`}
            >
              <div className={`size-7 rounded-md border flex items-center justify-center shrink-0 ${meta.cls}`}>
                <FileCode2 className="size-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] font-medium truncate flex items-center gap-1.5">
                  {m.label}
                  {active && <CheckCircle2 className="size-3.5 text-amber-600 shrink-0" />}
                </div>
                <div className="text-[10.5px] text-muted-foreground flex items-center gap-1.5">
                  <span className={`px-1.5 rounded border ${meta.cls}`}>{meta.label}</span>
                  <span>·</span>
                  <span>{m.badge}</span>
                </div>
              </div>
              {m.custom && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.stopPropagation(); removeCustom(m.id); }}
                  className="text-muted-foreground hover:text-destructive p-1"
                >
                  <Trash2 className="size-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <label className="rounded-lg border-2 border-dashed p-3 text-center hover:border-amber-500/60 hover:bg-amber-50/40 transition-colors cursor-pointer block">
        <Upload className="size-4 mx-auto mb-1 text-amber-700" />
        <div className="text-[12px] font-medium">Upload your own module</div>
        <div className="text-[10.5px] text-muted-foreground mt-0.5">
          Python (.py / .pkl) · R (.R / .rds) · VBA (.bas / .xlsm) · Excel (.xlsx)
        </div>
        <input
          type="file"
          className="hidden"
          accept=".py,.pkl,.ipynb,.r,.R,.rds,.bas,.xlsm,.cls,.xlsx,.xls"
          onChange={onUpload}
        />
      </label>
    </div>
  );
}

function DepRow({ label, items, tone }: { label: string; items: string[]; tone: "sky" | "indigo" }) {
  const toneCls = tone === "sky"
    ? "bg-sky-50 text-sky-800 border-sky-200"
    : "bg-indigo-50 text-indigo-800 border-indigo-200";
  return (
    <div>
      <div className="text-[11px] text-muted-foreground mb-1">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <span key={t} className={`text-[11px] px-2 py-0.5 rounded-full border ${toneCls}`}>{t}</span>
        ))}
      </div>
    </div>
  );
}

function buildManifesto(mode: "pure" | "reference" | "excel", config: Record<string, any>): Manifesto {
  if (mode === "pure") {
    return {
      formula: "Premium = (Frequency × Severity) × (1 + Trend)",
      summary:
        config.nlPrompt
          ? `Generated from the description: "${truncate(config.nlPrompt, 140)}". The node computes expected loss by combining historical frequency and average severity, then applies a configurable trend factor for inflation.`
          : "The node computes expected loss by combining historical frequency and average severity, then applies a trend factor for inflation.",
      code: PURE_CODE,
      dependencies: {
        columns: ["loss_frequency", "avg_severity", "trend_factor"],
        nodes: ["Cleaned Claims"],
      },
    };
  }
  if (mode === "reference") {
    const refId: string = config.referenceId ?? "glm-base";
    const custom: CustomModule[] = config.customModules ?? [];
    const customHit = custom.find((c) => c.id === refId);
    const builtin = REFERENCE_LIBRARY.find((r) => r.id === refId);
    const refName = customHit?.name ?? builtin?.label ?? "GLM_Base_Model";
    const refKind: RefKind = customHit?.kind ?? builtin?.kind ?? "python";
    const badge = customHit?.badge ?? builtin?.badge ?? "Gold Standard";
    return {
      formula: "log(μ) = Xβ + γ · Property_Age",
      summary: `Extends the ${refName} library (${REF_KIND_META[refKind].label}, ${badge}) with an additional linear term${config.refPrompt ? ` derived from your instructions: "${truncate(config.refPrompt, 120)}"` : ""}. The base model coefficients are preserved and the new variable is appended as a documented factor.`,
      code: customHit ? renderCustomCode(customHit, config.refPrompt) : REFERENCE_CODE,
      dependencies: {
        columns: ["property_age", "base_premium", "exposure"],
        nodes: [refName, "Cleaned Claims"],
      },
    };
  }
  return {
    formula: "Final = Base × (1 + Tax) × (1 + Commission)",
    summary: `Transcribed from the uploaded Excel calculator${config.excelName ? ` (${config.excelName})` : ""}. All cell formulas, named ranges, and dependencies were resolved into a deterministic Python function${config.outputCell ? `, with cell ${config.outputCell} as the output` : ""}.`,
    code: EXCEL_CODE,
    dependencies: {
      columns: ["base_premium", "tax_rate", "commission_rate"],
      nodes: ["Reference GLM", "Flood Loading"],
    },
  };
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function renderCustomCode(mod: CustomModule, extension?: string): string {
  const ext = extension ? `# Extension instructions:\n# ${extension}\n` : "";
  if (mod.kind === "python") {
    return `# Auto-generated by Influxus Logic Synthesis
# Mode: Reference Synthesis — extends ${mod.name} (Python)
${ext}
from custom_modules.${slug(mod.name)} import CarrierModel

class ExtendedCarrierModel(CarrierModel):
    """Inherits the firm's proprietary model; adds documented extension."""

    def predict(self, X):
        base = super().predict(X)
        # Documented extension layer
        return base * (1 + 0.012 * X.get("property_age", 0))
`;
  }
  if (mod.kind === "r") {
    return `# Auto-generated by Influxus Logic Synthesis
# Mode: Reference Synthesis — extends ${mod.name} (R, executed via rpy2)
${ext}
import rpy2.robjects as ro
ro.r['source']("custom_modules/${slug(mod.name)}.R")
carrier_model <- ro.r['carrier_model']

def predict(df):
    base = carrier_model(df)
    return base * (1 + 0.012 * df["property_age"])
`;
  }
  if (mod.kind === "vba") {
    return `' Auto-generated by Influxus Logic Synthesis
' Mode: Reference Synthesis — wraps ${mod.name} (VBA)
${ext.replace(/^#/gm, "'")}
Public Function ExtendedPremium(basePremium As Double, propertyAge As Double) As Double
    ' Delegate to firm's legacy VBA pricer
    Dim base As Double
    base = LegacyReinsurancePricer(basePremium)
    ExtendedPremium = base * (1 + 0.012 * propertyAge)
End Function
`;
  }
  return `# Auto-generated by Influxus Logic Synthesis
# Mode: Reference Synthesis — parsed from ${mod.name} (Excel)
${ext}
def carrier_excel_model(base_premium, property_age):
    """Replicates the firm's reference workbook in deterministic Python."""
    base = base_premium * 1.0  # named range "Carrier_Base"
    return base * (1 + 0.012 * property_age)
`;
}

function slug(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9]+/g, "_").toLowerCase();
}

const PURE_CODE = `# Auto-generated by Influxus Logic Synthesis
# Mode: Pure Natural Language

def burning_cost(df):
    """Expected loss using frequency × severity with inflation trend."""
    # Historical loss frequency per policy-year
    freq = df["loss_frequency"]
    # Average claim severity (USD)
    sev = df["avg_severity"]
    # Inflation trend factor applied to future periods
    trend = 1 + df["trend_factor"]  # e.g. 0.05 for +5%
    # Burning Cost = E[N] * E[X] * trend
    df["burning_cost"] = freq * sev * trend
    return df
`;

const REFERENCE_CODE = `# Auto-generated by Influxus Logic Synthesis
# Mode: Reference Synthesis — extends GLM_Base_Model

from glm_base_model import GLMBase

class GLMWithAgeFactor(GLMBase):
    """Inherits base GLM coefficients; adds Property_Age loading."""

    def predict(self, X):
        # Base log-linear prediction from parent model
        mu = super().predict(X)
        # Additional documented factor for Property_Age
        gamma = self.coefficients.get("property_age", 0.012)
        return mu * (1 + gamma * X["property_age"])
`;

const EXCEL_CODE = `# Auto-generated by Influxus Logic Synthesis
# Mode: Excel-to-Code (parsed from Final_Margin_Calculator.xlsx)

def final_premium(base_premium, tax_rate, commission_rate):
    """Replicates K42 from the legacy margin calculator."""
    # Tax loading (cell K12)
    taxed = base_premium * (1 + tax_rate)
    # Broker commission (cell K28)
    final = taxed * (1 + commission_rate)
    return final
`;
