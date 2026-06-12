import { useMemo, useState } from "react";
import Editor from "react-simple-code-editor";
import Prism from "prismjs";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-python";
import "prismjs/components/prism-r";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-basic";
import "prismjs/components/prism-vbnet";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  lang: string;                          // python | r | sql | excel | vba | js | ts
  value: string;
  onChange?: (v: string) => void;
  onLang?: (l: string) => void;
  readOnly?: boolean;
  languages?: { value: string; label: string }[];
  filename?: string;
  minHeight?: number;
};

const LANG_MAP: Record<string, { prism: any; ext: string; label: string }> = {
  python: { prism: Prism.languages.python,        ext: "py",   label: "Python" },
  r:      { prism: Prism.languages.r,             ext: "R",    label: "R" },
  sql:    { prism: Prism.languages.sql,           ext: "sql",  label: "SQL" },
  excel:  { prism: Prism.languages.clike,         ext: "xlsx", label: "Excel" },
  vba:    { prism: Prism.languages.vbnet,         ext: "bas",  label: "VBA" },
  js:     { prism: Prism.languages.javascript,    ext: "js",   label: "JavaScript" },
  ts:     { prism: Prism.languages.typescript ?? Prism.languages.javascript, ext: "ts", label: "TypeScript" },
};

const DEFAULT_LANGS = [
  { value: "python", label: "Python" },
  { value: "r",      label: "R" },
  { value: "sql",    label: "SQL" },
  { value: "excel",  label: "Excel" },
  { value: "vba",    label: "VBA" },
];

export function CodeEditor({
  lang, value, onChange, onLang, readOnly, languages = DEFAULT_LANGS,
  filename, minHeight = 220,
}: Props) {
  const meta = LANG_MAP[lang] ?? LANG_MAP.python;
  const [copied, setCopied] = useState(false);

  const lineCount = useMemo(() => Math.max(value.split("\n").length, 1), [value]);
  const gutter = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1).join("\n"),
    [lineCount],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  const file = filename ?? `transform.${meta.ext}`;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800/80 bg-[#0b1020] shadow-[0_8px_24px_-12px_rgba(2,6,23,0.6)]">
      {/* Title bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-rose-500/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-3 text-[11px] font-mono text-slate-400 truncate">{file}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {onLang && (
            <select
              className="bg-slate-800/80 text-slate-200 text-[11px] rounded px-2 py-0.5 border border-slate-700 hover:bg-slate-700/80 cursor-pointer focus:outline-none"
              value={lang}
              onChange={(e) => onLang(e.target.value)}
            >
              {languages.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-700 rounded px-2 py-0.5 border border-slate-700 transition-colors"
          >
            {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Editor body */}
      <div className="relative flex font-mono text-[12.5px] leading-[1.55]" style={{ minHeight }}>
        <pre
          aria-hidden
          className="select-none text-right text-slate-600 bg-slate-950/70 border-r border-slate-800/60 px-2.5 py-3 m-0"
          style={{ minWidth: 36 }}
        >
{gutter}
        </pre>
        <div className="flex-1 min-w-0">
          <Editor
            value={value}
            onValueChange={(v) => onChange?.(v)}
            highlight={(code) => {
              try {
                return Prism.highlight(code, meta.prism ?? Prism.languages.clike, lang);
              } catch {
                return code;
              }
            }}
            padding={12}
            readOnly={readOnly}
            spellCheck={false}
            className={cn(
              "font-mono text-[12.5px] leading-[1.55] caret-emerald-400 text-slate-100",
              "[&_textarea]:outline-none [&_textarea]:focus:outline-none",
            )}
            textareaClassName="!outline-none"
            style={{
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              minHeight,
            }}
          />
        </div>
      </div>
    </div>
  );
}
