/// <reference types="jest" />
/*
 * The HTML the Central prints as the plan's PDF (audit point 53, src/lib/planPdf.ts), and the plan's PDF reference
 * that travels inside the sealed plan (src/lib/planContent.ts).
 */
import { parsePlanContent, PLAN_LIMITS, type PlanContent } from '../planContent';
import { escapeHtml, planPdfDate, planPdfFooterHtml, planPdfFooterText, planPdfHtml, planPdfId, planPdfName, planPdfPaperOf, planPdfPrintOptions } from '../planPdf';

const plan = (over: Partial<Extract<PlanContent, { v: 2 }>> = {}): PlanContent =>
  parsePlanContent({
    v: 2,
    kind: 'full',
    title: 'Plan de 4 semanas',
    weeks: 4,
    notes: 'Toma agua durante el día.',
    days: [
      {
        label: 'Día 1',
        meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }, { food: 'Huevo', amount: '' }] }],
        exercises: [{ name: 'Sentadilla', sets: '4', reps: '12', rest: '60 s' }, { name: 'Caminar 20 min', sets: '-', reps: '-' }],
      },
      { label: 'Día 2', meals: [{ name: 'Cena', items: [{ food: 'Pollo', amount: '150 g' }] }], note: 'Día suave' },
    ],
    ...over,
  });

const base = { locale: 'es' as const, coach: 'marcos' as const, versionDate: '2026-12-07' };

describe('plan PDF: HTML template', () => {
  it('prints the title, weeks, coach, version date, notes, every meal and the routine as a table', () => {
    const html = planPdfHtml({ ...base, plan: plan() });
    expect(html).toContain('<html lang="es">');
    expect(html).toContain('<h1>Plan de 4 semanas</h1>');
    expect(html).toContain('<span>4 semanas</span><span>Tu coach: Marcos Feliz</span><span>Versión del 7 de diciembre de 2026</span>');
    expect(html).toContain('Notas de tu coach');
    expect(html).toContain('Toma agua durante el día.');
    expect(html).toContain('<h2>Día 1</h2>');
    expect(html).toContain('<h2>Día 2</h2>');
    expect(html).toContain('<li>Mangú <span class="amount">— 1 taza</span></li>');
    expect(html).toContain('<li>Huevo</li>');
    expect(html).toContain('<tr><td>Sentadilla</td><td>4</td><td>12</td><td>60 s</td></tr>');
    // A free line («Caminar 20 min») has no sets or reps: its cells stay empty instead of «-».
    expect(html).toContain('<tr><td>Caminar 20 min</td><td></td><td></td><td></td></tr>');
    expect(html).toContain('<strong>Nota:</strong> Día suave');
  });

  it('L3-40: is built to be read as a tagged PDF: headings in order, table headers, language, title, author and subject', () => {
    const html = planPdfHtml({ ...base, plan: plan() });
    expect(html).toContain('<main>');
    expect(html).toContain('<h2 class="label">Notas de tu coach</h2>');
    expect(html).toContain('<h3 class="label">Alimentación</h3>');
    expect(html).toContain('<h4>Desayuno</h4>');
    expect(html).toContain('<h3 class="label">Rutina</h3>');
    expect(html).toContain('<caption class="sr">Rutina del Día 1</caption>');
    expect(html).toContain('<th scope="col">Ejercicio</th><th scope="col">Series</th><th scope="col">Repeticiones</th><th scope="col">Descanso</th>');
    expect(html).toContain('<meta name="author" content="Marcos Feliz">');
    expect(html).toContain('<meta name="subject" content="Plan personalizado de alimentación y entrenamiento">');
    expect(html).toContain('<footer><p class="disclaimer">');
    // Exactly one h1, and no heading level is skipped before a day.
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html.indexOf('<h1>')).toBeLessThan(html.indexOf('<h2'));
  });

  it('L3-40: the Central prints it as a tagged PDF with an outline (Electron 45 options)', () => {
    expect(planPdfPrintOptions('es')).toEqual({
      pageSize: 'A4',
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: planPdfFooterHtml('es'),
      generateTaggedPDF: true,
      generateDocumentOutline: true,
    });
  });

  it('says who attends the plan (audit point 65) and the client name when the coach saved one', () => {
    const html = planPdfHtml({ ...base, coach: 'genesis', clientName: '  Ana  ', plan: plan() });
    expect(html).toContain('Tu coach: Génesis Vargas');
    expect(html).toContain('<span>Para: Ana</span>');
    expect(planPdfHtml({ ...base, clientName: '   ', plan: plan() })).not.toContain('Para:');
  });

  it('is in English for an English client, with the same plan text as the coach wrote it', () => {
    const html = planPdfHtml({ ...base, locale: 'en', plan: plan() });
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<span>4 weeks</span><span>Your coach: Marcos Feliz</span><span>Version of December 7, 2026</span>');
    expect(html).toContain('Notes from your coach');
    expect(html).toContain('<th scope="col">Exercise</th><th scope="col">Sets</th><th scope="col">Reps</th><th scope="col">Rest</th>');
    expect(html).toContain('<caption class="sr">Workout for Día 1</caption>');
    expect(html).toContain('Mangú');
    expect(html).toContain('fitness and transformation coaches, not doctors or dietitians');
    expect(html).not.toContain('Alimentación');
  });

  it('carries the coach-role notice and never promises results', () => {
    for (const locale of ['es', 'en'] as const) {
      const html = planPdfHtml({ ...base, locale, plan: plan() }).toLowerCase();
      expect(html).toMatch(locale === 'es' ? /no médicos ni nutricionistas/ : /not doctors or dietitians/);
      for (const word of ['garantiza', 'guarantee', 'cura', 'cure', 'médico certificado', 'nutricionista certificad']) expect(html).not.toContain(word);
    }
  });

  it('escapes every text from the plan: nothing the coach typed becomes markup', () => {
    const evil = '<script>alert(1)</script>"\'&';
    const html = planPdfHtml({
      ...base,
      clientName: '<b>x</b>',
      plan: plan({
        title: evil,
        notes: '<img src=x onerror=alert(1)>',
        days: [{ label: '<i>Día</i>', meals: [{ name: '<u>Cena</u>', items: [{ food: '<a href="javascript:x">P</a>', amount: '<1 taza>' }], note: '</div>' }], exercises: [{ name: '<x>', sets: '<3', reps: '>4', rest: '"60"', note: '<style>' }], note: '<hr>' }],
      }),
    });
    expect(html).not.toMatch(/<script|<img|<a |<i>|<u>|<b>|<x>|<hr>|<style>body|javascript:x"/);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;&quot;&#39;&amp;');
    expect(escapeHtml(`<>&"'`)).toBe('&lt;&gt;&amp;&quot;&#39;');
    // The only <style> is the page's own, and no script tag at all.
    expect(html.match(/<style>/g)).toHaveLength(1);
    expect(html).not.toMatch(/<script/i);
  });

  it('blocks anything remote with its own Content-Security-Policy', () => {
    const html = planPdfHtml({ ...base, plan: plan() });
    expect(html).toContain(`content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:"`);
    expect(html).not.toMatch(/https?:\/\//);
  });

  it('prints all 31 days of the longest plan', () => {
    const days = Array.from({ length: PLAN_LIMITS.days }, (_, i) => ({ label: `Día ${i + 1}`, exercises: [{ name: 'Plancha', sets: '3', reps: '30 s' }] }));
    const html = planPdfHtml({ ...base, plan: plan({ days }) });
    expect(html.match(/<section class="day">/g)).toHaveLength(31);
    expect(html).toContain('<h2>Día 31</h2>');
  });

  it('embeds the brand fonts and logo only when they are real base64, else falls back to system fonts', () => {
    const withAssets = planPdfHtml({ ...base, plan: plan(), assets: { serif: 'AAEC', sans: 'AAED', logo: 'iVBORw0K' } });
    expect(withAssets).toContain("font-family:'DM Serif Display';src:url(data:font/ttf;base64,AAEC)");
    expect(withAssets).toContain("font-family:'IBM Plex Sans';src:url(data:font/ttf;base64,AAED)");
    expect(withAssets).toContain('<img src="data:image/png;base64,iVBORw0K" alt="">');
    const bad = planPdfHtml({ ...base, plan: plan(), assets: { serif: "x');}body{", logo: '"><script>' } });
    expect(bad).not.toContain('@font-face');
    expect(bad).not.toContain('<img');
    expect(bad).toContain("'IBM Plex Sans','Segoe UI',Arial,sans-serif");
  });

  it('uses the brand colors and an A4 page', () => {
    const html = planPdfHtml({ ...base, plan: plan() });
    expect(html).toContain('@page{size:A4;');
    expect(html).toContain('#183E33');
    expect(html).toContain('#B74426');
  });

  it('L3-47: prints on Carta (US Letter) when the Central chooses it; A4 stays the default', () => {
    const letter = planPdfHtml({ ...base, plan: plan(), paper: 'letter' });
    expect(letter).toContain('@page{size:letter;');
    expect(letter).not.toContain('size:A4');
    expect(planPdfHtml({ ...base, plan: plan(), paper: 'a4' })).toContain('@page{size:A4;');
    expect(planPdfPrintOptions('es', 'letter').pageSize).toBe('Letter');
    expect(planPdfPrintOptions('es').pageSize).toBe('A4');
    // A saved choice that is not one of the two falls back to A4.
    expect(planPdfPaperOf('letter')).toBe('letter');
    expect(planPdfPaperOf('Legal')).toBe('a4');
    expect(planPdfPaperOf(undefined)).toBe('a4');
  });

  it('prints the plan without weeks or notes (a v:1 diet too)', () => {
    const v1 = parsePlanContent({ v: 1, kind: 'diet', title: 'Dieta', days: [{ label: 'Lunes', meals: [{ name: 'Almuerzo', items: [{ food: 'Arroz', amount: '1 taza' }] }] }] });
    const html = planPdfHtml({ ...base, plan: v1 });
    expect(html).toContain('<span>Tu coach: Marcos Feliz</span><span>Versión del 7 de diciembre de 2026</span>');
    expect(html).not.toContain('Notas de tu coach');
    expect(html).not.toContain('<table>');
  });
});

describe('plan PDF: footer, date and file name', () => {
  it('has the footer the owner asked for, and its English version', () => {
    expect(planPdfFooterText('es')).toBe('Marcos Feliz y Génesis Vargas · Coaches de fitness y de transformación');
    expect(planPdfFooterText('en')).toBe('Marcos Feliz and Génesis Vargas · Fitness and transformation coaches');
    const footer = planPdfFooterHtml('es');
    expect(footer).toContain('Marcos Feliz y Génesis Vargas · Coaches de fitness y de transformación');
    expect(footer).toContain('<span class="pageNumber"></span>/<span class="totalPages"></span>');
    expect(footer).toMatch(/font-size:\d/);
  });

  it('writes the date without Intl and leaves a bad one as it is', () => {
    expect(planPdfDate('2027-01-02', 'es')).toBe('2 de enero de 2027');
    expect(planPdfDate('2027-01-02', 'en')).toBe('January 2, 2027');
    expect(planPdfDate('2027-13-02', 'es')).toBe('2027-13-02');
    expect(planPdfDate('ayer', 'en')).toBe('ayer');
  });

  it('names the file safely, in the client language', () => {
    expect(planPdfName({ title: 'Plan de 4 semanas' }, 'es')).toBe('Plan Come Feliz - Plan de 4 semanas.pdf');
    expect(planPdfName({ title: 'My/plan: "cut"' }, 'en')).toBe('Come Feliz plan - My plan cut.pdf');
    expect(planPdfName({ title: 'x'.repeat(80) }, 'es').length).toBeLessThanOrEqual(80);
  });
});

describe('plan PDF reference inside the plan', () => {
  const ref = { id: 'planpdf_abcdefgh12345678', name: 'Plan.pdf', size: 1000, parts: 1, sha256: 'a'.repeat(64) };

  it('keeps a valid reference on a v:2 plan', () => {
    const p = plan({ pdf: ref });
    expect(p.v === 2 && p.pdf).toEqual(ref);
  });

  it('drops a broken reference without hiding the plan', () => {
    for (const bad of [{ ...ref, id: 'short' }, { ...ref, parts: 2 }, { ...ref, sha256: 'xyz' }, { ...ref, name: '../a.pdf' }, 'pdf', null]) {
      const p = plan({ pdf: bad as never });
      expect(p.title).toBe('Plan de 4 semanas');
      expect(p.v === 2 && p.pdf).toBeFalsy();
    }
  });

  it('is not read on a v:1 plan (older format, no PDF)', () => {
    const v1 = parsePlanContent({ v: 1, kind: 'diet', title: 'Dieta', pdf: ref, days: [{ label: 'Lunes', meals: [] }] });
    expect('pdf' in v1).toBe(false);
  });
});

describe('plan PDF id', () => {
  it('is fixed per plan and within the server id rules', () => {
    expect(planPdfId('svcplan_abcdefgh')).toBe('planpdf_abcdefgh');
    expect(planPdfId(`svcplan_${'a'.repeat(56)}`)).toHaveLength(64);
    expect(() => planPdfId(`svcplan_${'a'.repeat(57)}`)).toThrow('bad_plan_id');
    expect(() => planPdfId('svcplan_a/b')).toThrow('bad_plan_id');
  });
});
