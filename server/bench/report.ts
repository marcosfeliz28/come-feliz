/** Markdown report and CSV files (never contains photos, prompts or keys). */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { RunConfig } from "./config";
import type { RunPlan } from "./runner";
import { type CallRecord, type ConfigSummary, type Decision, type DecisionRule, type PackEconomics, packMargin, percentile } from "./scoring";

export interface ReportContext {
  dryRun: boolean;
  startedAt: Date;
  finishedAt: Date;
  plan: RunPlan;
  records: CallRecord[];
  summaries: ConfigSummary[];
  decision: Decision;
  rule: DecisionRule;
  pack: PackEconomics;
  locale: string;
  labelsPath: string;
  usedExample: boolean;
  skipped: { file: string; reason: string }[];
  placeholders: number;
  priceNotes: string[];
  warnings: string[];
  stoppedEarly: boolean;
  matchThreshold: number;
  geminiSchemaField: string;
}

const dash = "—";
const pct = (x: number | null) => (x === null ? dash : `${(x * 100).toFixed(0)} %`);
const pctValue = (x: number | null) => (x === null ? dash : `${x.toFixed(1)} %`);
const secs = (ms: number | null) => (ms === null ? dash : `${(ms / 1000).toFixed(1)} s`);
const int = (x: number | null) => (x === null ? dash : String(Math.round(x)));
const dec = (x: number | null, digits = 2) => (x === null ? dash : x.toFixed(digits));
const grams = (x: number | null) => (x === null ? dash : `${x.toFixed(1)} g`);

function usd(x: number | null, digits: number, partial = false): string {
  if (x === null) return "sin precio";
  return `${x < 0 ? "-" : ""}US$${Math.abs(x).toFixed(digits)}${partial ? " (parcial)" : ""}`;
}

function table(headers: string[], rows: string[][]): string {
  const esc = (s: string) => s.replace(/\|/g, "\\|");
  return [
    `| ${headers.map(esc).join(" | ")} |`,
    `|${headers.map(() => "---").join("|")}|`,
    ...rows.map((r) => `| ${r.map(esc).join(" | ")} |`),
  ].join("\n");
}

function minutes(ms: number): string {
  const m = ms / 60000;
  return m < 1 ? `${Math.round(ms / 1000)} s` : `${m.toFixed(1)} min`;
}

function localStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const OUTCOME_LABEL: Record<string, string> = {
  max_tokens: "cortada por max_tokens",
  timeout: "timeout",
  invalid_json: "JSON inválido",
  invalid_shape: "JSON con forma inválida",
  refusal: "rechazada por el modelo",
  rate_limit: "429 (límite de uso) tras reintentos",
  error: "error de API o conexión",
};

export function decisionText(ctx: Pick<ReportContext, "decision" | "rule" | "pack">): string[] {
  const { decision, rule, pack } = ctx;
  const lines: string[] = [];
  const w = decision.winner;
  if (!w || !decision.best) {
    lines.push(
      `**No hay ganadora:** ninguna configuración devolvió alimentos válidos en al menos el ${Math.round(rule.minOkRate * 100)} % de las fotos.`,
    );
    return lines;
  }
  const b = decision.best;
  lines.push(`**Ganadora: \`${w.config.id}\`**`, "");
  lines.push(`- Mejor calidad: \`${b.config.id}\` (error de kcal totales, mediana ${pctValue(b.kcalErr.p50)}; F1 de detección ${dec(b.f1)}).`);
  if (w !== b) {
    lines.push(
      `- La ganadora queda dentro del margen (error kcal mediana ${pctValue(w.kcalErr.p50)}, F1 ${dec(w.f1)}) y es más barata o más rápida.`,
    );
  }
  lines.push(`- Tan buenas como la mejor (dentro del margen): ${decision.nearBest.map((s) => `\`${s.config.id}\``).join(", ")}.`);
  const m = packMargin(w.costPer100Delivered, pack);
  if (w.costPer100Delivered === null) {
    lines.push("- **Atención:** la ganadora no tiene precio, así que no se pudo comparar su costo. Llena bench/gemini-prices.json y vuelve a generar el reporte con otra corrida.");
  }
  lines.push(
    `- Paquete de ${pack.packPhotos} fotos a US$${pack.packPrice.toFixed(2)}: neto US$${m.net.toFixed(2)} tras ${Math.round(pack.storeFee * 100)} % de comisión de la tienda; costo de IA ${usd(m.aiCost, 2)}; quedan ${usd(m.margin, 2)} (sin impuestos, servidor ni créditos no usados).`,
  );
  if (decision.excluded.length) {
    lines.push(`- Excluidas por fiabilidad: ${decision.excluded.map((e) => `\`${e.summary.config.id}\` (${e.reason})`).join("; ")}.`);
  }
  return lines;
}

export function renderMarkdown(ctx: ReportContext): string {
  const { summaries, decision, rule, pack } = ctx;
  const ranked = decision.ranking;
  const out: string[] = [];
  out.push("# Benchmark de IA de fotos — Come Feliz", "");
  if (ctx.dryRun) {
    out.push(
      "> **SIMULACIÓN.** No se llamó a ninguna IA. Las respuestas, tokens, tiempos y costos son **inventados** para probar la herramienta y el formato del reporte. No sirven para decidir nada.",
      "",
    );
  }
  if (ctx.stoppedEarly) out.push("> **Corrida interrumpida:** el reporte usa solo las llamadas terminadas.", "");
  const photos = ctx.plan.photos.length;
  out.push(
    `- Fecha: ${localStamp(ctx.startedAt)} (hora local) · duración ${minutes(ctx.finishedAt.getTime() - ctx.startedAt.getTime())}`,
    `- Fotos usadas: ${photos}${ctx.skipped.length ? ` (omitidas: ${ctx.skipped.length})` : ""}${ctx.placeholders ? ` · ${ctx.placeholders} con imagen de relleno` : ""} · repeticiones: ${ctx.plan.repeats} · llamadas: ${ctx.records.length} de ${ctx.plan.totalCalls} · idioma: ${ctx.locale}`,
    `- Etiquetas: \`${ctx.labelsPath}\`${ctx.usedExample ? " (EJEMPLO inventado)" : ""}`,
    "",
  );

  out.push("## Decisión", "", ...decisionText(ctx), "");
  out.push(
    "**Regla (calidad primero):** se descartan las configuraciones con menos de " +
      `${Math.round(rule.minOkRate * 100)} % de respuestas válidas. La mejor es la de menor error mediano en las kcal totales de la foto ` +
      `(empate: mayor F1 de detección de alimentos). Todas las que estén a ${rule.kcalMarginPts} puntos o menos de su error y a ${rule.f1Margin} o menos de su F1 ` +
      "cuentan como igual de buenas; entre ellas gana la más barata por foto entregada y, si empatan, la más rápida (latencia p95).",
    "",
    `> Con 30–50 fotos, diferencias de 1–2 puntos pueden ser azar. Si las finalistas están muy cerca, repítelas con \`--repeats 2\` o más fotos.`,
    "",
  );

  out.push("## 1. Calidad (de mejor a peor)", "");
  out.push(
    table(
      ["#", "Configuración", "Error kcal mediana", "Error kcal p90", "Error kcal mediana (solo válidas)", "F1", "Precisión", "Recall"],
      ranked.map((s, i) => [
        String(i + 1),
        `${s === decision.winner ? "**" : ""}${s.config.id}${s === decision.winner ? "**" : ""}`,
        pctValue(s.kcalErr.p50),
        pctValue(s.kcalErr.p90),
        pctValue(s.kcalErrOkOnly.p50),
        dec(s.f1),
        dec(s.precision),
        dec(s.recall),
      ]),
    ),
    "",
  );

  out.push("## 2. Fiabilidad y velocidad", "");
  out.push(
    table(
      ["Configuración", "JSON válido", "Cortadas (max_tokens)", "Timeouts", "Otros errores", "Fallbacks", "Latencia p50", "Latencia p95"],
      ranked.map((s) => [s.config.id, pct(s.okRate), pct(s.truncatedRate), pct(s.timeoutRate), pct(s.errorRate), String(s.fallbacks), secs(s.latencyMs.p50), secs(s.latencyMs.p95)]),
    ),
    "",
  );

  out.push("## 3. Costo por foto y margen del paquete", "");
  out.push(
    table(
      ["Configuración", "Costo/foto p50", "p95", "p99", "100 llamadas", "100 fotos entregadas", `Margen paquete US$${pack.packPrice.toFixed(2)}`],
      ranked.map((s) => {
        const partial = s.unpricedCalls > 0 && s.unpricedCalls < s.calls;
        const m = packMargin(s.costPer100Delivered, pack);
        const delivers = s.okRate > 0;
        return [
          s.config.id,
          usd(s.costPerCall.p50, 4, partial),
          usd(s.costPerCall.p95, 4, partial),
          usd(s.costPerCall.p99, 4, partial),
          usd(s.costPer100Calls, 2, partial),
          delivers ? usd(s.costPer100Delivered, 2, partial) : "no entrega",
          delivers ? usd(m.margin, 2, partial) : "no entrega",
        ];
      }),
    ),
    "",
    `"100 fotos entregadas" suma los fallos: si una foto falla, la app devuelve el crédito y el usuario la repite. Neto del paquete: US$${packMargin(null, pack).net.toFixed(2)}.`,
    "",
  );

  out.push("## 4. Tokens por foto", "");
  out.push(
    table(
      ["Configuración", "Entrada p50", "Entrada p95", "Entrada p99", "Salida p50", "Salida p95", "Salida p99"],
      ranked.map((s) => [s.config.id, int(s.inputTokens.p50), int(s.inputTokens.p95), int(s.inputTokens.p99), int(s.outputTokens.p50), int(s.outputTokens.p95), int(s.outputTokens.p99)]),
    ),
    "",
    "La salida incluye el razonamiento (thinking), que se cobra como salida y cuenta para max_tokens.",
    "",
  );

  out.push("## 5. Macros y porciones", "");
  out.push(
    table(
      ["Configuración", "Error proteína (mediana)", "Error carbohidratos", "Error grasa", "Error gramos por alimento (mediana)", "p90", "Error kcal por alimento (mediana)"],
      ranked.map((s) => [
        s.config.id,
        grams(s.proteinAbsErr.p50),
        grams(s.carbsAbsErr.p50),
        grams(s.fatAbsErr.p50),
        pctValue(s.gramsAbsPctErr.p50),
        pctValue(s.gramsAbsPctErr.p90),
        pctValue(s.itemKcalAbsPctErr.p50),
      ]),
    ),
    "",
    "Proteína, carbohidratos y grasa: diferencia absoluta en gramos del total de la foto. Gramos y kcal por alimento: solo alimentos emparejados con la etiqueta.",
    "",
  );

  const failures = ranked.flatMap((s) =>
    Object.entries(s.details)
      .sort((a, b) => b[1] - a[1])
      .map(([detail, n]) => [s.config.id, detail, String(n)]),
  );
  out.push("## 6. Fallos", "");
  out.push(failures.length ? table(["Configuración", "Detalle", "Llamadas"], failures) : "Ningún fallo.", "");
  const outcomeCounts = new Map<string, number>();
  for (const s of summaries) for (const [o, n] of Object.entries(s.outcomes)) if (o !== "ok") outcomeCounts.set(o, (outcomeCounts.get(o) ?? 0) + (n ?? 0));
  if (outcomeCounts.size) {
    out.push(`Total por tipo: ${[...outcomeCounts].map(([o, n]) => `${OUTCOME_LABEL[o] ?? o}: ${n}`).join(" · ")}.`, "");
  }

  out.push("## 7. Cómo se calcula", "");
  out.push(
    "- **JSON válido:** la respuesta pasó por el mismo sanitizador que producción y trajo la lista de alimentos. Una respuesta cortada por max_tokens nunca se usa (como en producción).",
    "- **Error kcal:** |kcal predichas − kcal reales| / kcal reales del total de la foto. Una llamada fallida cuenta como 0 kcal (100 % de error), porque el usuario no recibe nada.",
    `- **Detección:** los nombres se comparan sin mayúsculas, acentos ni palabras pequeñas, con plurales y parecido de letras (umbral ${ctx.matchThreshold}) y con el mapa de alias. Precisión = aciertos / alimentos predichos; recall = aciertos / alimentos reales; F1 combina ambos.`,
    "- **Percentiles:** interpolación lineal. Con pocas fotos, p95 y p99 son casi el máximo.",
    "- **Costo:** tokens facturados × precio del modelo que respondió (con fallback se suma cada modelo). Los timeouts se cuentan con el costo del peor caso porque pueden cobrarse; los 429 y errores de API no se cobran.",
    "- **Timeouts:** el cliente corta la llamada al pasar el tiempo configurado, sin reintentos (como producción); su latencia cuenta como ese tiempo.",
    "- **429 (límite de uso):** se espera y se repite (hasta 5 veces); esos reintentos no se cobran. Otros errores no se repiten, como en producción.",
    `- **Gemini:** esquema JSON enviado en \`${ctx.geminiSchemaField}\`. Los nombres de campos de su API están marcados A VERIFICAR (ver docs/BENCHMARK_IA.md).`,
    "",
  );

  out.push("## 8. Precios usados", "", ...ctx.priceNotes.map((p) => `- ${p}`), "");
  const notes = [...ctx.warnings, ...ctx.skipped.map((s) => `${s.file} omitida: ${s.reason}`)];
  if (notes.length) out.push("## 9. Avisos", "", ...notes.map((n) => `- ${n}`), "");
  return out.join("\n");
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(Math.round(value * 1e6) / 1e6) : "";
  if (typeof value === "boolean") return value ? "si" : "no";
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // spreadsheet formula injection
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function csv(headers: string[], rows: unknown[][]): string {
  // BOM so Excel reads accents correctly.
  return "﻿" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

function configCells(c: RunConfig): unknown[] {
  return [c.id, c.provider, c.model, c.effort ?? "", c.maxTokens, c.timeoutMs / 1000];
}

export function renderCallsCsv(records: readonly CallRecord[]): string {
  return csv(
    [
      "config", "proveedor", "modelo", "effort", "max_tokens", "timeout_s", "foto", "repeticion", "intentos", "resultado", "detalle", "nota",
      "modelo_servido", "fallback", "latencia_ms", "tokens_entrada", "tokens_salida", "costo_usd", "costo_estimado", "alimentos_reales",
      "alimentos_predichos", "aciertos", "precision", "recall", "kcal_real", "kcal_predicha", "error_kcal_pct", "error_proteina_g",
      "error_carbohidratos_g", "error_grasa_g", "error_gramos_pct_mediana",
    ],
    records.map((r) => {
      const usage = r.result.usage;
      return [
        ...configCells(r.config),
        r.file,
        r.repeat,
        r.attempts,
        r.result.outcome,
        r.result.detail,
        r.result.note ?? "",
        r.result.servedModel ?? "",
        r.result.fallback,
        Math.round(r.result.latencyMs),
        usage ? usage.reduce((n, u) => n + u.inputTokens, 0) : null,
        usage ? usage.reduce((n, u) => n + u.outputTokens, 0) : null,
        r.costUsd,
        r.costIsEstimate,
        r.score.truthCount,
        r.score.predCount,
        r.score.matched,
        r.score.precision,
        r.score.recall,
        r.score.truthKcal,
        r.score.predKcal,
        r.score.kcalAbsPctError,
        r.score.proteinAbsErr,
        r.score.carbsAbsErr,
        r.score.fatAbsErr,
        percentile(r.score.gramsAbsPctErrors, 50),
      ];
    }),
  );
}

export function renderSummaryCsv(ctx: Pick<ReportContext, "summaries" | "decision" | "pack">): string {
  return csv(
    [
      "config", "proveedor", "modelo", "effort", "max_tokens", "timeout_s", "llamadas", "json_valido_pct", "cortadas_pct", "timeouts_pct",
      "otros_errores_pct", "fallbacks", "error_kcal_mediana_pct", "error_kcal_p90_pct", "f1", "precision", "recall", "latencia_p50_ms",
      "latencia_p95_ms", "tokens_entrada_p50", "tokens_entrada_p95", "tokens_entrada_p99", "tokens_salida_p50", "tokens_salida_p95",
      "tokens_salida_p99", "costo_foto_p50_usd", "costo_foto_p95_usd", "costo_foto_p99_usd", "costo_100_llamadas_usd",
      "costo_100_entregadas_usd", "margen_paquete_usd", "llamadas_sin_precio", "ganadora",
    ],
    ctx.decision.ranking.map((s) => [
      ...configCells(s.config),
      s.calls,
      s.okRate * 100,
      s.truncatedRate * 100,
      s.timeoutRate * 100,
      s.errorRate * 100,
      s.fallbacks,
      s.kcalErr.p50,
      s.kcalErr.p90,
      s.f1,
      s.precision,
      s.recall,
      s.latencyMs.p50,
      s.latencyMs.p95,
      s.inputTokens.p50,
      s.inputTokens.p95,
      s.inputTokens.p99,
      s.outputTokens.p50,
      s.outputTokens.p95,
      s.outputTokens.p99,
      s.costPerCall.p50,
      s.costPerCall.p95,
      s.costPerCall.p99,
      s.costPer100Calls,
      s.costPer100Delivered,
      packMargin(s.costPer100Delivered, ctx.pack).margin,
      s.unpricedCalls,
      s === ctx.decision.winner,
    ]),
  );
}

export function resultsDirName(date: Date, dryRun: boolean): string {
  const p = (n: number) => String(n).padStart(2, "0");
  const stamp = `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}_${p(date.getHours())}-${p(date.getMinutes())}-${p(date.getSeconds())}`;
  return dryRun ? `${stamp}_simulacion` : stamp;
}

export async function writeReport(resultsRoot: string, ctx: ReportContext): Promise<{ dir: string; files: string[] }> {
  let dir = join(resultsRoot, resultsDirName(ctx.startedAt, ctx.dryRun));
  for (let n = 2; ; n++) {
    try {
      await mkdir(dir, { recursive: false });
      break;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === "ENOENT") await mkdir(resultsRoot, { recursive: true });
      else if (code === "EEXIST") dir = join(resultsRoot, `${resultsDirName(ctx.startedAt, ctx.dryRun)}-${n}`);
      else throw err;
    }
  }
  const files = [
    ["reporte.md", renderMarkdown(ctx)],
    ["resumen.csv", renderSummaryCsv(ctx)],
    ["llamadas.csv", renderCallsCsv(ctx.records)],
  ] as const;
  for (const [name, content] of files) await writeFile(join(dir, name), content, "utf8");
  return { dir, files: files.map(([name]) => join(dir, name)) };
}
