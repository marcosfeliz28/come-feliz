/** Shared styling for the HTML pages (public pages and admin panel). */
import { escapeHtml } from "../lib/http";

export const BASE_CSS = `
:root {
  --accent: #D9480F;
  --accent-strong: #B83D0C;
  --accent-soft: #FDE5D8;
  --text: #1B1B1F;
  --muted: #5F5B57;
  --bg: #FFF8F3;
  --card: #FFFFFF;
  --border: #EFE3DA;
  --ok: #2B8A3E;
  --ok-soft: #E3F4E6;
  --warn: #9C6500;
  --warn-soft: #FFF1D6;
  --bad: #C92A2A;
  --bad-soft: #FDE2E2;
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :root {
    --accent: #FF7A3D;
    --accent-strong: #FF9160;
    --accent-soft: #3A2318;
    --text: #F3EEEA;
    --muted: #B5ADA7;
    --bg: #141316;
    --card: #1E1C20;
    --border: #2F2B30;
    --ok: #69DB7C;
    --ok-soft: #1D3322;
    --warn: #FFC56B;
    --warn-soft: #3A2E17;
    --bad: #FF8787;
    --bad-soft: #3B1F21;
  }
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
a { color: var(--accent); }
a:hover { color: var(--accent-strong); }
.wrap { max-width: 760px; margin: 0 auto; padding: 20px 16px 48px; }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; text-decoration: none; color: var(--text); }
.brand-dot { width: 28px; height: 28px; border-radius: 8px; background: var(--accent); display: inline-block; }
header.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
nav.links { display: flex; gap: 14px; flex-wrap: wrap; font-size: 14px; }
h1 { font-size: 28px; line-height: 1.25; margin: 8px 0 4px; }
h2 { font-size: 20px; margin: 28px 0 8px; }
h3 { font-size: 17px; margin: 20px 0 6px; }
p, li { color: var(--text); }
.muted { color: var(--muted); }
.card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
.button {
  display: inline-block; background: var(--accent); color: #fff; border: 0; border-radius: 12px;
  padding: 12px 18px; font-weight: 600; font-size: 16px; text-decoration: none; cursor: pointer;
}
.button:hover { background: var(--accent-strong); color: #fff; }
footer.bottom { margin-top: 40px; font-size: 14px; color: var(--muted); }
`;

export interface PageOptions {
  lang: "es" | "en";
  title: string;
  appName: string;
  /** Pre-rendered, already-escaped HTML for the <main> element. */
  body: string;
  /** Pre-rendered, already-escaped HTML for the header navigation. */
  nav?: string;
  footer?: string;
}

export function renderPage(opts: PageOptions): string {
  return `<!doctype html>
<html lang="${opts.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(opts.title)} · ${escapeHtml(opts.appName)}</title>
<link rel="icon" href="data:,">
<style>${BASE_CSS}</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <a class="brand" href="/support${opts.lang === "en" ? "?lang=en" : ""}"><span class="brand-dot" aria-hidden="true"></span>${escapeHtml(opts.appName)}</a>
  ${opts.nav ?? ""}
</header>
<main>
${opts.body}
</main>
${opts.footer ? `<footer class="bottom">${opts.footer}</footer>` : ""}
</div>
</body>
</html>`;
}

/** CSP for the static public pages: no scripts at all. */
export const PUBLIC_PAGE_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
