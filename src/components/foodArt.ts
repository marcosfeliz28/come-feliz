import type { FoodArtKind } from '../lib/foodArt';

/**
 * Food drawings for the 2 October 2026 redesign. The owner's choice was free images first: these are
 * original drawings made for Come Feliz (no third-party rights), in one style: a plate seen from
 * above on a warm table. They show what kind of food something is, never its portion, ingredients or
 * calories, and are hidden from screen readers wherever they are used. A real photo can replace any
 * of them later without changing the screens (FoodArt takes either).
 */

const W = 200;

/** Table and plate shared by the plated dishes. */
const plate = (bg: string) =>
  `<rect width="${W}" height="${W}" fill="${bg}"/>` +
  `<path d="M0 150 200 118V200H0Z" fill="#000" opacity=".035"/>` +
  `<ellipse cx="106" cy="112" rx="82" ry="80" fill="#3B2A1A" opacity=".10"/>` +
  `<circle cx="100" cy="102" r="82" fill="#FFFDF8"/>` +
  `<circle cx="100" cy="102" r="66" fill="#F4EDE2"/>` +
  `<circle cx="100" cy="102" r="66" fill="none" stroke="#E6DCCB" stroke-width="1.5"/>`;

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}">${body}</svg>`;

/** Cilantro leaves, a little green that ties the dishes together. */
const herbs = (points: [number, number, number][]) =>
  points.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${r} ${x} ${y})" fill="#4E8A3E"/>`).join('');

const riceMound = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy + 3}" rx="${rx}" ry="${ry}" fill="#E7DDCB"/>` +
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF"/>` +
  Array.from({ length: 14 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180;
    const d = Math.sqrt(i / 14);
    const x = cx + Math.cos(a) * rx * 0.75 * d;
    const y = cy + Math.sin(a) * ry * 0.75 * d;
    return `<rect x="${(x - 3).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="6" height="2.2" rx="1.1" transform="rotate(${(i * 47) % 180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#EAE2D2"/>`;
  }).join('');

const beanPool = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#7A2E25"/>` +
  `<ellipse cx="${cx - rx * 0.2}" cy="${cy - ry * 0.25}" rx="${rx * 0.55}" ry="${ry * 0.4}" fill="#8E3A2E" opacity=".7"/>` +
  Array.from({ length: 9 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180;
    const d = Math.sqrt((i + 0.5) / 9);
    const x = cx + Math.cos(a) * rx * 0.7 * d;
    const y = cy + Math.sin(a) * ry * 0.7 * d;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="4" transform="rotate(${(i * 61) % 180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#A24C3A"/><ellipse cx="${(x - 1.5).toFixed(1)}" cy="${(y - 1.2).toFixed(1)}" rx="2" ry="1" fill="#C8735F"/>`;
  }).join('');

const drumstick = (x: number, y: number, rot: number) =>
  `<g transform="rotate(${rot} ${x} ${y})">` +
  `<rect x="${x + 22}" y="${y - 4}" width="18" height="8" rx="4" fill="#F3E9D8"/>` +
  `<circle cx="${x + 41}" cy="${y - 4}" r="5" fill="#F3E9D8"/><circle cx="${x + 41}" cy="${y + 4}" r="5" fill="#F3E9D8"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="30" ry="19" fill="#94451F"/>` +
  `<ellipse cx="${x - 5}" cy="${y - 6}" rx="17" ry="7" fill="#B8622F" opacity=".85"/>` +
  `<ellipse cx="${x - 9}" cy="${y - 8}" rx="6" ry="2.5" fill="#D98A4E" opacity=".8"/>` +
  `</g>`;

const tomato = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#D8452B"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#EE6A4E"/>` +
  `<circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="1.6" fill="#F7D9A8"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.15}" r="1.6" fill="#F7D9A8"/><circle cx="${x}" cy="${y + r * 0.35}" r="1.6" fill="#F7D9A8"/>`;

const leaf = (x: number, y: number, rx: number, ry: number, rot: number, fill: string) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${fill}"/>` +
  `<path d="M${x - rx * 0.8} ${y}h${rx * 1.6}" transform="rotate(${rot} ${x} ${y})" stroke="#3D6E2F" stroke-width="1.2" opacity=".5"/>`;

const salad = (cx: number, cy: number, s: number) =>
  leaf(cx - 14 * s, cy - 6 * s, 20 * s, 12 * s, -25, '#6FA548') +
  leaf(cx + 12 * s, cy - 10 * s, 19 * s, 11 * s, 30, '#5C9640') +
  leaf(cx, cy + 10 * s, 21 * s, 12 * s, 5, '#7DB255') +
  tomato(cx + 14 * s, cy + 10 * s, 9 * s) +
  `<circle cx="${cx - 14 * s}" cy="${cy + 12 * s}" r="${8 * s}" fill="#CFE6A8" stroke="#4E8A3E" stroke-width="${2 * s}"/>` +
  `<circle cx="${cx - 2 * s}" cy="${cy - 14 * s}" r="${7 * s}" fill="none" stroke="#9B3A6B" stroke-width="${2.2 * s}"/>`;

const ART: Record<FoodArtKind, string> = {
  plate: svg(
    plate('#F6E3D3') +
      riceMound(76, 86, 30, 24) +
      beanPool(84, 130, 26, 17) +
      drumstick(118, 80, 20) +
      salad(130, 128, 0.75) +
      herbs([
        [120, 66, 20],
        [128, 96, -30],
      ]),
  ),
  rice: svg(plate('#F1E7D6') + riceMound(100, 100, 46, 38) + herbs([[112, 82, 30], [84, 112, -20], [118, 116, 60]])),
  beans: svg(
    plate('#F6E3D3') +
      `<circle cx="100" cy="102" r="52" fill="#E9DCC6"/><circle cx="100" cy="102" r="46" fill="#7A2E25"/>` +
      beanPool(100, 102, 40, 40) +
      herbs([[92, 80, 20], [118, 108, -40]]),
  ),
  chicken: svg(
    plate('#F1E7D6') +
      `<ellipse cx="100" cy="104" rx="54" ry="46" fill="#C8743C"/><ellipse cx="96" cy="96" rx="36" ry="26" fill="#D58A4D" opacity=".6"/>` +
      drumstick(84, 92, -20) +
      drumstick(108, 122, 25) +
      `<rect x="122" y="80" width="18" height="5" rx="2.5" transform="rotate(35 131 82)" fill="#D8452B"/><rect x="66" y="122" width="16" height="5" rx="2.5" transform="rotate(-25 74 124)" fill="#E9C46A"/>` +
      herbs([[124, 100, 10], [72, 108, -30], [100, 140, 40]]),
  ),
  eggs: svg(
    plate('#DDEBDF') +
      `<g transform="rotate(-18 76 98)"><ellipse cx="76" cy="98" rx="24" ry="31" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/><circle cx="76" cy="100" r="13" fill="#F2B33D"/><circle cx="72" cy="96" r="4.5" fill="#F7CB6B"/></g>` +
      `<g transform="rotate(16 126 108)"><ellipse cx="126" cy="108" rx="24" ry="31" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/><circle cx="126" cy="110" r="13" fill="#F2B33D"/><circle cx="122" cy="106" r="4.5" fill="#F7CB6B"/></g>` +
      `<circle cx="70" cy="90" r="1.3" fill="#3B2A1A"/><circle cx="80" cy="104" r="1.3" fill="#3B2A1A"/><circle cx="130" cy="114" r="1.3" fill="#3B2A1A"/><circle cx="120" cy="102" r="1.3" fill="#3B2A1A"/>` +
      herbs([[98, 136, 10], [106, 70, -30]]),
  ),
  friedEgg: svg(
    plate('#F1E7D6') +
      `<path d="M62 92c-6-24 22-38 42-30 20-14 48 0 40 24 16 12 6 40-16 40-12 16-44 14-50-2-22 2-32-20-16-32z" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/>` +
      `<circle cx="102" cy="98" r="18" fill="#F2B33D"/><circle cx="96" cy="92" r="6" fill="#F7CB6B"/>` +
      `<path d="M70 118q8 6 18 4" stroke="#D9A75A" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>` +
      herbs([[132, 124, 20], [74, 80, -30]]),
  ),
  scrambledEgg: svg(
    plate('#F1E7D6') +
      [[78, 90, 20], [104, 82, 18], [124, 100, 19], [92, 112, 21], [118, 124, 16], [72, 120, 14]]
        .map(([x, y, r]) => `<path d="M${x - r} ${y}q${r * 0.4} ${-r} ${r} ${-r * 0.8}q${r * 0.8} ${-r * 0.2} ${r} ${r * 0.7}q${-r * 0.1} ${r} ${-r} ${r}q${-r * 0.9} 0 ${-r} ${-r * 0.9}z" fill="#F5C843" stroke="#E2A92A" stroke-width="1.5"/>`)
        .join('') +
      herbs([[100, 100, 10], [86, 128, -20], [128, 84, 40]]),
  ),
  fish: svg(
    plate('#DCE8EE') +
      `<g transform="rotate(-12 96 104)"><path d="M146 104l22-18v36z" fill="#C98A4E"/><ellipse cx="98" cy="104" rx="52" ry="26" fill="#D9A066"/>` +
      `<ellipse cx="92" cy="96" rx="36" ry="10" fill="#E8BC86" opacity=".7"/>` +
      `<path d="M72 86l8 36M90 82l8 42M108 82l8 42M126 86l6 34" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round" opacity=".55"/>` +
      `<circle cx="58" cy="100" r="3.5" fill="#3B2A1A"/></g>` +
      `<circle cx="138" cy="142" r="15" fill="#F4D35E"/><circle cx="138" cy="142" r="12" fill="#F8E38E"/>` +
      `<path d="M138 130v24M126 142h24M130 134l16 16M146 134l-16 16" stroke="#F4D35E" stroke-width="1.5"/>` +
      herbs([[62, 138, 20], [72, 146, -30]]),
  ),
  meat: svg(
    plate('#F6E3D3') +
      `<ellipse cx="100" cy="104" rx="54" ry="46" fill="#A65A2E"/>` +
      [
        [80, 88, -15],
        [112, 84, 20],
        [92, 114, 10],
        [124, 114, -25],
        [70, 116, 30],
      ]
        .map(([x, y, r]) => `<rect x="${x - 13}" y="${y - 10}" width="26" height="20" rx="7" transform="rotate(${r} ${x} ${y})" fill="#6E3420"/><rect x="${x - 9}" y="${y - 7}" width="12" height="5" rx="2.5" transform="rotate(${r} ${x} ${y})" fill="#8C4A2C"/>`)
        .join('') +
      `<rect x="104" y="98" width="20" height="5" rx="2.5" transform="rotate(30 114 100)" fill="#E2B13C"/><rect x="78" y="100" width="18" height="5" rx="2.5" transform="rotate(-40 87 102)" fill="#5C9640"/>` +
      herbs([[136, 96, 10], [96, 140, -30]]),
  ),
  salad: svg(plate('#DDEBDF') + salad(100, 102, 1.45)),
  viveres: svg(
    plate('#F1E7D6') +
      `<ellipse cx="100" cy="108" rx="48" ry="38" fill="#D9B45A"/><ellipse cx="96" cy="100" rx="44" ry="34" fill="#E9C46A"/>` +
      `<path d="M66 96q14-8 28 0M84 116q16-8 30 0M104 92q12-6 22 0" stroke="#D4A94E" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      [
        [84, 86],
        [110, 82],
        [100, 104],
        [122, 104],
        [80, 108],
      ]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="none" stroke="#A23B72" stroke-width="3"/>`)
        .join(''),
  ),
  tostones: svg(
    plate('#F6E3D3') +
      [
        [74, 86],
        [118, 80],
        [96, 112],
        [134, 118],
        [66, 124],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#C9862E"/><circle cx="${x}" cy="${y}" r="17" fill="#E3A33F"/><circle cx="${x - 4}" cy="${y - 4}" r="6" fill="#EDBE68" opacity=".8"/>`)
        .join('') +
      `<circle cx="120" cy="146" r="2" fill="#FFFFFF"/><circle cx="84" cy="146" r="2" fill="#FFFFFF"/><circle cx="104" cy="80" r="2" fill="#FFFFFF"/>`,
  ),
  oats: svg(
    plate('#F1E7D6') +
      `<circle cx="100" cy="102" r="56" fill="#E8D3A8"/><circle cx="96" cy="96" r="40" fill="#EEDDB9" opacity=".8"/>` +
      [
        [84, 86],
        [104, 80],
        [120, 96],
        [112, 118],
        [88, 116],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#F7E7A9" stroke="#E9D27E" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="#C9A54E"/>`)
        .join('') +
      `<ellipse cx="72" cy="104" rx="6" ry="4" fill="#9A6A3C"/><ellipse cx="102" cy="100" rx="6" ry="4" transform="rotate(40 102 100)" fill="#9A6A3C"/><ellipse cx="128" cy="116" rx="6" ry="4" fill="#9A6A3C"/>` +
      `<circle cx="96" cy="132" r="1.4" fill="#8C5A2E"/><circle cx="76" cy="122" r="1.4" fill="#8C5A2E"/><circle cx="114" cy="74" r="1.4" fill="#8C5A2E"/>`,
  ),
  fruit: svg(
    plate('#F6E3D3') +
      `<g transform="rotate(-15 92 100)"><rect x="56" y="70" width="72" height="62" rx="24" fill="#E8932F"/>` +
      [0, 1, 2]
        .flatMap((r) => [0, 1, 2, 3].map((col) => `<rect x="${60 + col * 17}" y="${74 + r * 18}" width="14" height="15" rx="4" fill="${(r + col) % 2 ? '#F6B444' : '#F2A93B'}"/>`))
        .join('') +
      `</g>` +
      leaf(144, 72, 18, 8, -35, '#4E8A3E') +
      `<circle cx="140" cy="134" r="13" fill="#F7E7A9" stroke="#E9D27E" stroke-width="2"/><circle cx="140" cy="134" r="2.5" fill="#C9A54E"/>` +
      `<circle cx="118" cy="148" r="12" fill="#F7E7A9" stroke="#E9D27E" stroke-width="2"/><circle cx="118" cy="148" r="2.5" fill="#C9A54E"/>`,
  ),
  soup: svg(
    `<rect width="200" height="200" fill="#F1E7D6"/><ellipse cx="106" cy="112" rx="82" ry="80" fill="#3B2A1A" opacity=".10"/>` +
      `<circle cx="100" cy="102" r="82" fill="#FFFDF8"/><circle cx="100" cy="102" r="70" fill="#E3D6C1"/><circle cx="100" cy="102" r="62" fill="#D9A441"/>` +
      `<circle cx="92" cy="94" r="40" fill="#E2B456" opacity=".6"/>` +
      `<rect x="66" y="78" width="22" height="16" rx="6" fill="#F3EAD6"/><rect x="110" y="120" width="22" height="16" rx="6" transform="rotate(20 121 128)" fill="#F3EAD6"/>` +
      `<circle cx="120" cy="84" r="11" fill="#E9C46A" stroke="#D4A94E" stroke-width="2"/><circle cx="80" cy="122" r="10" fill="#E9C46A" stroke="#D4A94E" stroke-width="2"/>` +
      `<rect x="92" y="98" width="20" height="16" rx="6" fill="#7B3B22"/><rect x="128" y="100" width="16" height="13" rx="5" fill="#7B3B22"/>` +
      `<circle cx="100" cy="74" r="9" fill="#F2C94C"/>` +
      Array.from({ length: 6 }, (_, i) => `<circle cx="${96 + (i % 3) * 4}" cy="${71 + Math.floor(i / 3) * 5}" r="1.4" fill="#E0B23A"/>`).join('') +
      herbs([[104, 132, 20], [70, 100, -30], [134, 126, 50]]),
  ),
  bread: svg(
    `<rect width="200" height="200" fill="#F1E7D6"/><ellipse cx="104" cy="116" rx="80" ry="58" fill="#3B2A1A" opacity=".08"/>` +
      `<rect x="26" y="70" width="148" height="92" rx="24" fill="#E7D3B0"/><rect x="32" y="76" width="136" height="80" rx="20" fill="#EFE0C3"/>` +
      [
        [72, 104, -10],
        [126, 98, 12],
        [100, 132, 4],
      ]
        .map(
          ([x, y, r]) =>
            `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="34" ry="21" fill="#C9883F"/><ellipse cx="${x - 4}" cy="${y - 4}" rx="26" ry="13" fill="#D9A15B"/>` +
            `<path d="M${x - 14} ${y - 8}l8 14M${x - 2} ${y - 10}l8 14M${x + 10} ${y - 8}l7 12" stroke="#B9783A" stroke-width="3" stroke-linecap="round"/></g>`,
        )
        .join(''),
  ),
  dairy: svg(
    `<rect width="200" height="200" fill="#DCE8EE"/><ellipse cx="100" cy="166" rx="74" ry="12" fill="#3B2A1A" opacity=".10"/>` +
      `<path d="M58 46h52l-6 116H64z" fill="#FFFFFF" stroke="#D5DEE3" stroke-width="2"/><path d="M60 64h48l-5 98H65z" fill="#F7F7F2"/>` +
      `<path d="M62 64h44" stroke="#E6ECEF" stroke-width="3"/>` +
      `<path d="M104 160l60-34v34z" fill="#F2C94C"/><path d="M104 160l60-34-12-8-48 30z" fill="#F7DC7A"/>` +
      `<circle cx="140" cy="146" r="5" fill="#E0B23A"/><circle cx="124" cy="152" r="3.5" fill="#E0B23A"/><circle cx="154" cy="138" r="3" fill="#E0B23A"/>`,
  ),
  drink: svg(
    `<rect width="200" height="200" fill="#F6E3D3"/><ellipse cx="100" cy="166" rx="60" ry="12" fill="#3B2A1A" opacity=".10"/>` +
      `<path d="M72 44h56l-8 118H80z" fill="#FFFFFF" opacity=".75" stroke="#E6D6C4" stroke-width="2"/><path d="M75 70h50l-6 90H81z" fill="#F4A13A"/>` +
      `<path d="M77 70h46" stroke="#F8C37A" stroke-width="4"/><rect x="104" y="26" width="6" height="70" rx="3" transform="rotate(14 107 60)" fill="#4E8A3E"/>` +
      `<circle cx="134" cy="56" r="17" fill="#F4A13A"/><circle cx="134" cy="56" r="13" fill="#F8C37A"/><path d="M134 43v26M121 56h26M125 47l18 18M143 47l-18 18" stroke="#F4A13A" stroke-width="1.5"/>`,
  ),
  coffee: svg(
    `<rect width="200" height="200" fill="#F1E7D6"/><ellipse cx="106" cy="110" rx="66" ry="64" fill="#3B2A1A" opacity=".10"/>` +
      `<circle cx="100" cy="102" r="66" fill="#FFFDF8"/><circle cx="100" cy="102" r="54" fill="#EFE6D8"/>` +
      `<rect x="138" y="94" width="34" height="16" rx="8" fill="#FFFDF8" stroke="#E6DCCB" stroke-width="2"/>` +
      `<circle cx="100" cy="102" r="40" fill="#FFFFFF" stroke="#E6DCCB" stroke-width="2"/><circle cx="100" cy="102" r="33" fill="#6F4A2E"/>` +
      `<circle cx="94" cy="96" r="14" fill="#8A6040" opacity=".6"/>`,
  ),
  sweet: svg(
    `<rect width="200" height="200" fill="#F6E3D3"/><ellipse cx="104" cy="150" rx="80" ry="22" fill="#3B2A1A" opacity=".10"/>` +
      `<ellipse cx="100" cy="142" rx="80" ry="24" fill="#FFFDF8"/><ellipse cx="100" cy="142" rx="66" ry="18" fill="#F4EDE2"/>` +
      `<ellipse cx="100" cy="140" rx="58" ry="14" fill="#B5651D" opacity=".85"/>` +
      `<path d="M52 136 64 82h72l12 54z" fill="#F2C46D"/><path d="M52 136q48 14 96 0" fill="#E9B456"/>` +
      `<ellipse cx="100" cy="82" rx="36" ry="10" fill="#9C4F14"/><ellipse cx="96" cy="80" rx="22" ry="5" fill="#C06A22" opacity=".8"/>` +
      `<path d="M70 84q-2 14 2 22M84 90q0 10 3 14M118 90q1 12-2 18M130 86q2 10-1 16" stroke="#9C4F14" stroke-width="5" stroke-linecap="round" fill="none"/>` +
      `<path d="M76 100q4 18 0 30" stroke="#F7D68C" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
  ),
  oil: svg(
    plate('#F1E7D6') +
      `<ellipse cx="100" cy="104" rx="34" ry="26" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/>` +
      `<ellipse cx="100" cy="102" rx="27" ry="19" fill="#E9B63C"/><ellipse cx="92" cy="96" rx="10" ry="5" fill="#F6D57A" opacity=".8"/>` +
      `<path d="M126 92l34-26" stroke="#B9B2A4" stroke-width="7" stroke-linecap="round"/>` +
      herbs([[64, 136, 20], [140, 132, -30]]),
  ),
};

export function foodArtXml(kind: FoodArtKind): string {
  return ART[kind];
}
