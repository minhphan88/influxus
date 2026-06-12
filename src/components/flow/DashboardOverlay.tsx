import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, MapPin, TrendingUp, Layers, DollarSign, Activity } from "lucide-react";

type Props = { open: boolean; onClose: () => void };

const HOTSPOTS = [
  { id: 1, top: "62%", left: "26%", r: 44, label: "FL", pml: "$48M" },
  { id: 2, top: "48%", left: "30%", r: 32, label: "TX", pml: "$32M" },
  { id: 3, top: "30%", left: "70%", r: 28, label: "NY", pml: "$26M" },
  { id: 4, top: "55%", left: "20%", r: 22, label: "LA", pml: "$18M" },
  { id: 5, top: "38%", left: "22%", r: 18, label: "CO", pml: "$11M" },
  { id: 6, top: "44%", left: "82%", r: 16, label: "MA", pml: "$9M" },
  { id: 7, top: "70%", left: "38%", r: 14, label: "GA", pml: "$7M" },
];

export function DashboardOverlay({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col"
    >
      {/* Header */}
      <header className="h-14 border-b border-slate-800 px-5 flex items-center gap-3 shrink-0">
        <div className="size-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
          <Activity className="size-4 text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-emerald-400">Portfolio Dashboard</div>
          <div className="text-sm font-semibold text-slate-100">Hurricane Season · 2026 Q3 · 124,803 policies</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <KPI label="AAL" value="$12.4M" icon={TrendingUp} tone="emerald" />
          <KPI label="1-in-250 PML" value="$184M" icon={Layers} tone="amber" />
          <KPI label="Premium" value="$642M" icon={DollarSign} tone="sky" />
          <Button variant="outline" size="sm" onClick={onClose} className="ml-2 bg-transparent text-slate-200 border-slate-700 hover:bg-slate-800 hover:text-white">
            <X className="size-4 mr-1.5" /> Close
          </Button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-3 grid-rows-2 gap-3 p-3 min-h-0">
        {/* Heatmap */}
        <Panel title="Geospatial Exposure Heatmap" subtitle="Top concentrations by 1-in-250 PML" className="col-span-2 row-span-2">
          <div className="absolute inset-0 rounded-lg overflow-hidden">
            {/* faux dark map */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at 30% 60%, rgba(16,185,129,0.08), transparent 60%)," +
                  "radial-gradient(ellipse at 70% 30%, rgba(56,189,248,0.06), transparent 60%)," +
                  "linear-gradient(180deg, #0b1220 0%, #0a0f1c 100%)",
              }}
            />
            {/* grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-25" preserveAspectRatio="none">
              {Array.from({ length: 12 }).map((_, i) => (
                <line key={`v${i}`} x1={`${(i + 1) * 8}%`} y1="0" x2={`${(i + 1) * 8}%`} y2="100%" stroke="#1f2937" strokeWidth="1" />
              ))}
              {Array.from({ length: 8 }).map((_, i) => (
                <line key={`h${i}`} x1="0" y1={`${(i + 1) * 12}%`} x2="100%" y2={`${(i + 1) * 12}%`} stroke="#1f2937" strokeWidth="1" />
              ))}
            </svg>
            {/* faint coastline */}
            <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 100 60" preserveAspectRatio="none">
              <path d="M5 30 Q 15 20 25 32 T 45 35 T 70 28 T 95 36" stroke="#1e3a5f" strokeWidth="0.4" fill="none" />
              <path d="M8 50 Q 25 45 40 52 T 75 48 T 98 54" stroke="#1e3a5f" strokeWidth="0.4" fill="none" />
            </svg>
            {/* hotspots */}
            {HOTSPOTS.map((h, i) => (
              <motion.div
                key={h.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: "spring" }}
                style={{ top: h.top, left: h.left, width: h.r * 2, height: h.r * 2, marginTop: -h.r, marginLeft: -h.r }}
                className="absolute rounded-full bg-rose-500/30 border border-rose-400/60 flex items-center justify-center"
              >
                <div className="absolute inset-0 rounded-full bg-rose-500/40 animate-ping opacity-30" />
                <div className="relative text-center">
                  <div className="text-[10px] font-bold text-white flex items-center gap-0.5 justify-center">
                    <MapPin className="size-2.5" />{h.label}
                  </div>
                  <div className="text-[9px] text-rose-100">{h.pml}</div>
                </div>
              </motion.div>
            ))}
            {/* legend */}
            <div className="absolute bottom-3 left-3 rounded-md bg-slate-900/80 border border-slate-700 px-2.5 py-1.5 text-[10px] text-slate-300 flex items-center gap-2">
              <span>PML</span>
              <span className="inline-block h-1.5 w-16 rounded-full" style={{ background: "linear-gradient(90deg,#fde68a,#fb923c,#ef4444,#7f1d1d)" }} />
              <span>$5M → $50M+</span>
            </div>
          </div>
        </Panel>

        {/* EP Curve */}
        <Panel title="Exceedance Probability Curve" subtitle="Annual loss vs. return period">
          <EPChart />
        </Panel>

        {/* Loss triangle */}
        <Panel title="Loss Development Triangle" subtitle="Cumulative paid losses ($M)">
          <LossTriangle />
        </Panel>
      </div>
    </motion.div>
  );
}

function KPI({ label, value, icon: Icon, tone }: { label: string; value: string; icon: React.ComponentType<{ className?: string }>; tone: "emerald" | "amber" | "sky" }) {
  const toneCls = tone === "emerald" ? "text-emerald-400" : tone === "amber" ? "text-amber-400" : "text-sky-400";
  return (
    <div className="rounded-md border border-slate-700 bg-slate-900/60 px-3 py-1.5 flex items-center gap-2">
      <Icon className={`size-4 ${toneCls}`} />
      <div className="leading-tight">
        <div className="text-[10px] text-slate-400 uppercase tracking-wider">{label}</div>
        <div className="text-sm font-semibold text-slate-100">{value}</div>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, className, children }: { title: string; subtitle?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`relative rounded-xl border border-slate-800 bg-slate-900/40 overflow-hidden ${className ?? ""}`}>
      <div className="absolute top-0 left-0 right-0 z-10 px-3 py-2 border-b border-slate-800 bg-slate-900/70 backdrop-blur flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">{title}</div>
          {subtitle && <div className="text-[10px] text-slate-400">{subtitle}</div>}
        </div>
      </div>
      <div className="absolute inset-0 pt-10">{children}</div>
    </div>
  );
}

function EPChart() {
  // x: return period log scale, y: loss
  const points = [
    [5, 12], [10, 22], [25, 38], [50, 60], [100, 92], [250, 138], [500, 168], [1000, 195],
  ];
  const w = 100, h = 100;
  const maxX = Math.log10(1000), minX = Math.log10(5);
  const maxY = 200;
  const path = points.map(([x, y], i) => {
    const px = ((Math.log10(x) - minX) / (maxX - minX)) * w;
    const py = h - (y / maxY) * h;
    return `${i === 0 ? "M" : "L"}${px.toFixed(2)},${py.toFixed(2)}`;
  }).join(" ");

  return (
    <div className="absolute inset-0 p-4">
      <svg viewBox={`-8 -4 ${w + 12} ${h + 12}`} className="w-full h-full">
        {/* grid */}
        {[0, 25, 50, 75, 100].map((y) => (
          <line key={y} x1="0" y1={y} x2={w} y2={y} stroke="#1f2937" strokeWidth="0.3" />
        ))}
        {[10, 25, 50, 100, 250, 500].map((x) => {
          const px = ((Math.log10(x) - minX) / (maxX - minX)) * w;
          return <line key={x} x1={px} y1="0" x2={px} y2={h} stroke="#1f2937" strokeWidth="0.3" />;
        })}
        {/* area */}
        <path d={`${path} L ${w},${h} L 0,${h} Z`} fill="url(#epGrad)" opacity="0.5" />
        <path d={path} stroke="#34d399" strokeWidth="1.2" fill="none" />
        {points.map(([x, y], i) => {
          const px = ((Math.log10(x) - minX) / (maxX - minX)) * w;
          const py = h - (y / maxY) * h;
          return <circle key={i} cx={px} cy={py} r="1.2" fill="#34d399" />;
        })}
        <defs>
          <linearGradient id="epGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#0a0f1c" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* axes labels */}
        {[10, 50, 250, 1000].map((x) => {
          const px = ((Math.log10(x) - minX) / (maxX - minX)) * w;
          return <text key={x} x={px} y={h + 6} fontSize="3" fill="#64748b" textAnchor="middle">{x}y</text>;
        })}
        {[50, 100, 150, 200].map((y) => (
          <text key={y} x="-2" y={h - (y / maxY) * h + 1} fontSize="3" fill="#64748b" textAnchor="end">${y}M</text>
        ))}
      </svg>
    </div>
  );
}

function LossTriangle() {
  const data = [
    [12.4, 18.2, 21.0, 22.5, 23.1],
    [14.1, 21.0, 24.3, 26.0, null],
    [15.8, 23.5, 27.1, null, null],
    [17.3, 25.6, null, null, null],
    [18.9, null, null, null, null],
  ];
  const years = ["2022", "2023", "2024", "2025", "2026"];
  const dev = ["12m", "24m", "36m", "48m", "60m"];
  const max = 27.1;
  return (
    <div className="absolute inset-0 p-3 overflow-auto">
      <table className="text-[10px] w-full border-separate border-spacing-0.5">
        <thead>
          <tr>
            <th className="text-slate-400 font-medium text-left pl-1">AY</th>
            {dev.map((d) => (<th key={d} className="text-slate-400 font-medium px-1">{d}</th>))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td className="text-slate-300 font-semibold pl-1 pr-2">{years[i]}</td>
              {row.map((v, j) => {
                if (v == null) return <td key={j} className="rounded bg-slate-900/40 text-slate-700">—</td>;
                const intensity = v / max;
                return (
                  <td
                    key={j}
                    className="rounded text-center text-slate-50 font-mono"
                    style={{ background: `rgba(16,185,129,${0.18 + intensity * 0.55})`, padding: "4px 2px" }}
                  >
                    {v.toFixed(1)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 text-[10px] text-slate-400 leading-relaxed">
        Chain-ladder projects ultimate losses by year. Diagonal cells are the latest valuation.
      </div>
    </div>
  );
}
