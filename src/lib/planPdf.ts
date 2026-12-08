/*
 * The PDF of a personalized plan (audit point 53): the HTML the Central prints to an A4 PDF (Electron
 * webContents.printToPDF, coach-app/src/main.ts) when it delivers a plan. Pure and dependency-free, so it is tested
 * here (src/lib/__tests__/planPdf.test.ts) and bundled into the Central as is. Every text that comes from the plan is
 * escaped: the page is static HTML with no script (the window that prints it also runs without JavaScript).
 *
 * Content rules (docs/AUDITORIA-PLANES.md): the coaches are «coaches de fitness y de transformación», never doctors or
 * dietitians; nothing is promised or «guaranteed»; no health claims. The texts of the page are in the client's
 * language (es/en); the plan itself is printed as the coach wrote it.
 *
 * Screen readers (decision of 8 Dec 2026, L3-40; CL-054): the page is built to be read as a tagged PDF. One h1 (the plan),
 * h2 for the coach's notes and each day, h3 for «Alimentación»/«Rutina», h4 for each meal; the routine table has column
 * headers (scope="col") and a caption; the document has its language, title, author and subject; the logo is decorative.
 * Chromium only writes those tags into the PDF when the Central prints with `generateTaggedPDF` and
 * `generateDocumentOutline` (Electron 45, experimental): planPdfPrintOptions gives the Central the options to pass. A real
 * screen reader check of a printed PDF is still to be done.
 */
import { COACHES, teamNames, type CoachId } from './coaches';
import { cleanPdfName } from './chatPdf';
import type { PlanContent, PlanDay } from './planContent';

export type PlanPdfLocale = 'es' | 'en';

/**
 * The sheet the plan is printed on (decision of 8 Dec 2026, L3-47; CL-090): A4, as until now, or Carta (US Letter, the usual
 * sheet in the Dominican Republic). The Central offers the choice; without one it stays A4, so nothing changes until the coach
 * picks Carta. A PDF already delivered keeps the sheet it was printed on (its bytes are stored as they were).
 */
export type PlanPdfPaper = 'a4' | 'letter';
export const PLAN_PDF_PAPERS: readonly PlanPdfPaper[] = ['a4', 'letter'];
export const DEFAULT_PLAN_PDF_PAPER: PlanPdfPaper = 'a4';

/** A saved choice of sheet, or the default for anything else. */
export function planPdfPaperOf(value: unknown): PlanPdfPaper {
  return value === 'letter' || value === 'a4' ? value : DEFAULT_PLAN_PDF_PAPER;
}

/** The CSS @page size and Electron's pageSize of each sheet. */
const PAPER = { a4: { css: 'A4', electron: 'A4' }, letter: { css: 'letter', electron: 'Letter' } } as const;

/** Brand colors of the app's light theme (src/theme/index.ts) and its two typefaces (assets/fonts). */
export const PLAN_PDF_BRAND = {
  green: '#183E33',
  terracotta: '#B74426',
  paper: '#F7F5F1',
  sand: '#EFEAE3',
  line: '#DED6C9',
  muted: '#4F5F57',
  serif: 'DM Serif Display',
  sans: 'IBM Plex Sans',
} as const;

const TEXTS = {
  es: {
    lang: 'es',
    kicker: 'Plan personalizado',
    weeks: (n: number) => (n === 1 ? '1 semana' : `${n} semanas`),
    coach: (name: string) => `Tu coach: ${name}`,
    client: (name: string) => `Para: ${name}`,
    version: (date: string) => `Versión del ${date}`,
    notes: 'Notas de tu coach',
    meals: 'Alimentación',
    routine: 'Rutina',
    exercise: 'Ejercicio',
    sets: 'Series',
    reps: 'Repeticiones',
    rest: 'Descanso',
    dayNote: 'Nota',
    routineCaption: (day: string) => `Rutina del ${day}`,
    subject: 'Plan personalizado de alimentación y entrenamiento',
    role: 'Coaches de fitness y de transformación',
    disclaimer:
      'Marcos Feliz y Génesis Vargas son coaches de fitness y de transformación, no médicos ni nutricionistas. Este plan no sustituye la atención de un profesional de la salud: si tienes una condición médica, estás embarazada o tomas medicamentos, consulta a tu médico antes de empezar y ante cualquier molestia.',
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fileStem: 'Plan Come Feliz',
  },
  en: {
    lang: 'en',
    kicker: 'Personalized plan',
    weeks: (n: number) => (n === 1 ? '1 week' : `${n} weeks`),
    coach: (name: string) => `Your coach: ${name}`,
    client: (name: string) => `For: ${name}`,
    version: (date: string) => `Version of ${date}`,
    notes: 'Notes from your coach',
    meals: 'Meals',
    routine: 'Workout',
    exercise: 'Exercise',
    sets: 'Sets',
    reps: 'Reps',
    rest: 'Rest',
    dayNote: 'Note',
    routineCaption: (day: string) => `Workout for ${day}`,
    subject: 'Personalized meal and training plan',
    role: 'Fitness and transformation coaches',
    disclaimer:
      'Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. This plan does not replace care from a health professional: if you have a medical condition, are pregnant or take medication, talk to your doctor before you start and if anything feels wrong.',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fileStem: 'Come Feliz plan',
  },
} as const;

/** The footer of every page, as the owner asked for it (Spanish) and its English version. */
export function planPdfFooterText(locale: PlanPdfLocale): string {
  return `${teamNames(locale)} · ${TEXTS[locale].role}`;
}

/** Text as HTML: the five characters that could open markup or an attribute are escaped. */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** «7 de diciembre de 2026» / «December 7, 2026» from YYYY-MM-DD (no Intl: the same on every PC). */
export function planPdfDate(dateKey: string, locale: PlanPdfLocale): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return dateKey;
  const month = TEXTS[locale].months[Number(m[2]) - 1];
  if (!month) return dateKey;
  const day = Number(m[3]);
  return locale === 'en' ? `${month} ${day}, ${m[1]}` : `${day} de ${month} de ${m[1]}`;
}

/** The file name the client downloads: «Plan Come Feliz - <title>.pdf» (safe characters, at most 80). */
export function planPdfName(plan: Pick<PlanContent, 'title'>, locale: PlanPdfLocale): string {
  // A slash in the title is a separator, not a folder: cleanPdfName would keep only what follows it.
  return cleanPdfName(`${TEXTS[locale].fileStem} - ${plan.title.replace(/[\\/]/g, ' ')}`);
}

/**
 * The id of a plan's PDF on the server, fixed per plan (a retried delivery replaces the same file): «planpdf_<service>»
 * for the plan of a purchase (svcplan_<service>), so it stays within the 16–64 characters of an id.
 */
export function planPdfId(planId: string): string {
  const id = `planpdf_${planId.replace(/^svcplan_/, '')}`;
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(id)) throw new Error('bad_plan_id');
  return id;
}

export type PlanPdfInput = {
  plan: PlanContent;
  locale: PlanPdfLocale;
  /** Who attends this plan (audit point 65). */
  coach: CoachId;
  /** The day this version is delivered, YYYY-MM-DD. */
  versionDate: string;
  /** The name the coach saved for the client in the Central, if any. */
  clientName?: string | null;
  /** The brand typefaces and logo, base64 (TTF, PNG). Without them the page falls back to system fonts and no logo. */
  assets?: { serif?: string; sans?: string; logo?: string };
  /** The sheet (L3-47): A4 unless the coach chose Carta. */
  paper?: PlanPdfPaper;
};

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
const b64 = (v: string | undefined) => (v && B64.test(v) ? v : null);

function fontFaces(assets: PlanPdfInput['assets']): string {
  const out: string[] = [];
  const serif = b64(assets?.serif);
  const sans = b64(assets?.sans);
  if (serif) out.push(`@font-face{font-family:'${PLAN_PDF_BRAND.serif}';src:url(data:font/ttf;base64,${serif}) format('truetype');font-weight:400;}`);
  if (sans) out.push(`@font-face{font-family:'${PLAN_PDF_BRAND.sans}';src:url(data:font/ttf;base64,${sans}) format('truetype');font-weight:100 700;}`);
  return out.join('\n');
}

function css(assets: PlanPdfInput['assets'], paper: PlanPdfPaper): string {
  const b = PLAN_PDF_BRAND;
  return `${fontFaces(assets)}
@page{size:${PAPER[paper].css};margin:16mm 15mm 18mm 15mm;}
*{box-sizing:border-box;}
html,body{margin:0;padding:0;}
body{font-family:'${b.sans}','Segoe UI',Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:${b.green};-webkit-print-color-adjust:exact;print-color-adjust:exact;}
h1,h2,.brand{font-family:'${b.serif}',Georgia,'Times New Roman',serif;font-weight:400;margin:0;}
.top{display:flex;align-items:center;gap:10px;border-bottom:3px solid ${b.terracotta};padding-bottom:8px;margin-bottom:14px;}
.top img{width:34px;height:34px;border-radius:8px;}
.brand{font-size:17pt;color:${b.green};}
.kicker{margin-left:auto;font-size:8.5pt;letter-spacing:.12em;text-transform:uppercase;color:${b.terracotta};font-weight:700;}
h1{font-size:24pt;line-height:1.15;margin-bottom:6px;}
.meta{color:${b.muted};font-size:9.5pt;margin:0 0 14px;}
.meta span+span::before{content:' · ';}
.notes{background:${b.sand};border-left:4px solid ${b.green};border-radius:6px;padding:10px 12px;margin-bottom:16px;white-space:pre-wrap;}
.label{font-family:'${b.sans}','Segoe UI',Arial,sans-serif;font-size:8.5pt;letter-spacing:.1em;text-transform:uppercase;font-weight:700;color:${b.terracotta};margin:0 0 4px;}
.meal h4{font-size:10.5pt;font-weight:700;margin:0;}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}
.day{border:1px solid ${b.line};border-radius:8px;padding:10px 12px 8px;margin-bottom:12px;break-inside:avoid-page;page-break-inside:avoid;}
.day h2{font-size:15pt;margin-bottom:6px;}
.meal{margin:0 0 8px;break-inside:avoid;page-break-inside:avoid;}
ul{margin:2px 0 0;padding-left:16px;}
li{margin:1px 0;}
.amount{color:${b.muted};}
.small{color:${b.muted};font-size:9pt;white-space:pre-wrap;margin:0;}
table{width:100%;border-collapse:collapse;margin:2px 0 6px;font-size:9.8pt;}
th{text-align:left;font-weight:700;color:${b.muted};border-bottom:1px solid ${b.line};padding:3px 4px;}
td{border-bottom:1px solid ${b.line};padding:3px 4px;vertical-align:top;}
tr{break-inside:avoid;page-break-inside:avoid;}
.disclaimer{margin-top:16px;padding-top:8px;border-top:1px solid ${b.line};color:${b.muted};font-size:8.5pt;break-inside:avoid;}`;
}

function dayHtml(d: PlanDay, t: (typeof TEXTS)[PlanPdfLocale]): string {
  const parts: string[] = [`<h2>${escapeHtml(d.label)}</h2>`];
  if (d.meals?.length) {
    parts.push(`<h3 class="label">${t.meals}</h3>`);
    for (const m of d.meals) {
      const items = m.items.map((it) => `<li>${escapeHtml(it.food)}${it.amount ? ` <span class="amount">— ${escapeHtml(it.amount)}</span>` : ''}</li>`).join('');
      parts.push(`<div class="meal"><h4>${escapeHtml(m.name)}</h4>${items ? `<ul>${items}</ul>` : ''}${m.note ? `<p class="small">${escapeHtml(m.note)}</p>` : ''}</div>`);
    }
  }
  if (d.exercises?.length) {
    parts.push(`<h3 class="label">${t.routine}</h3>`);
    const rows = d.exercises
      .map((e) => {
        const note = e.note ? `<div class="small">${escapeHtml(e.note)}</div>` : '';
        const sets = e.sets === '-' ? '' : escapeHtml(e.sets);
        const reps = e.reps === '-' ? '' : escapeHtml(e.reps);
        return `<tr><td>${escapeHtml(e.name)}${note}</td><td>${sets}</td><td>${reps}</td><td>${e.rest ? escapeHtml(e.rest) : ''}</td></tr>`;
      })
      .join('');
    parts.push(
      `<table><caption class="sr">${escapeHtml(t.routineCaption(d.label))}</caption><thead><tr><th scope="col">${t.exercise}</th><th scope="col">${t.sets}</th><th scope="col">${t.reps}</th><th scope="col">${t.rest}</th></tr></thead><tbody>${rows}</tbody></table>`,
    );
  }
  if (d.note) parts.push(`<p class="small"><strong>${t.dayNote}:</strong> ${escapeHtml(d.note)}</p>`);
  return `<section class="day">${parts.join('')}</section>`;
}

/** The whole page: brand header, title and data line, the coach's notes, every day, and the coach-role notice. */
export function planPdfHtml(input: PlanPdfInput): string {
  const t = TEXTS[input.locale];
  const { plan } = input;
  const weeks = plan.v === 2 && plan.weeks ? plan.weeks : null;
  const meta = [
    weeks ? t.weeks(weeks) : null,
    t.coach(COACHES[input.coach].name),
    input.clientName?.trim() ? t.client(input.clientName.trim()) : null,
    t.version(planPdfDate(input.versionDate, input.locale)),
  ].filter((x): x is string => x !== null);
  const logo = b64(input.assets?.logo);
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:">
<title>${escapeHtml(plan.title)}</title>
<meta name="author" content="${escapeHtml(COACHES[input.coach].name)}">
<meta name="subject" content="${escapeHtml(t.subject)}">
<meta name="description" content="${escapeHtml(t.subject)}">
<style>${css(input.assets, planPdfPaperOf(input.paper))}</style>
</head>
<body>
<header class="top">${logo ? `<img src="data:image/png;base64,${logo}" alt="">` : ''}<span class="brand">Come Feliz</span><span class="kicker">${t.kicker}</span></header>
<main>
<h1>${escapeHtml(plan.title)}</h1>
<p class="meta">${meta.map((m) => `<span>${escapeHtml(m)}</span>`).join('')}</p>
${plan.notes ? `<h2 class="label">${t.notes}</h2><div class="notes">${escapeHtml(plan.notes)}</div>` : ''}
${plan.days.map((d) => dayHtml(d, t)).join('\n')}
</main>
<footer><p class="disclaimer">${escapeHtml(t.disclaimer)}</p></footer>
</body>
</html>`;
}

/**
 * The options the Central passes to Electron's `webContents.printToPDF` for the plan (coach-app/src/main.ts): the page size
 * from the page's own CSS, the footer, and a tagged PDF with its outline from the headings (L3-40), so screen readers can
 * read it. Both tag options are experimental in Electron 45 and are checked with a real screen reader. `paper` (L3-47) must be
 * the same sheet the page was made with.
 */
export function planPdfPrintOptions(
  locale: PlanPdfLocale,
  paper: PlanPdfPaper = DEFAULT_PLAN_PDF_PAPER,
): {
  pageSize: 'A4' | 'Letter';
  preferCSSPageSize: true;
  printBackground: true;
  displayHeaderFooter: true;
  headerTemplate: string;
  footerTemplate: string;
  generateTaggedPDF: true;
  generateDocumentOutline: true;
} {
  return {
    pageSize: PAPER[planPdfPaperOf(paper)].electron,
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: planPdfFooterHtml(locale),
    generateTaggedPDF: true,
    generateDocumentOutline: true,
  };
}

/**
 * The footer Chromium prints on every page (printToPDF footerTemplate): the coaches and their role, and the page
 * number. Chromium gives the template no styles of its own, so the font size is set here.
 */
export function planPdfFooterHtml(locale: PlanPdfLocale): string {
  const b = PLAN_PDF_BRAND;
  return `<div style="width:100%;margin:0 15mm;font-family:'${b.sans}',Arial,sans-serif;font-size:7.5pt;color:${b.muted};display:flex;justify-content:space-between;"><span>${escapeHtml(planPdfFooterText(locale))}</span><span><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>`;
}
