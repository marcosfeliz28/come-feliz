import { Asset } from 'expo-asset';

/**
 * On the web the font files are declared once, as one family with its weights, so a `fontWeight`
 * picks the right file (the same as on Android and iOS).
 */
const FILES: [number, number][] = [
  [400, require('../../assets/fonts/Inter-Regular.ttf')],
  [500, require('../../assets/fonts/Inter-Medium.ttf')],
  [600, require('../../assets/fonts/Inter-SemiBold.ttf')],
  [700, require('../../assets/fonts/Inter-Bold.ttf')],
];

let done = false;

export function loadAppFonts(): void {
  if (done || typeof document === 'undefined') return;
  done = true;
  const serif = `@font-face{font-family:'DM Serif Display';font-style:normal;font-weight:400;font-display:swap;src:url('${Asset.fromModule(require('../../assets/fonts/DMSerifDisplay-Regular.ttf')).uri}') format('truetype');}`;
  const css = FILES.map(
    ([weight, file]) =>
      `@font-face{font-family:'Inter';font-style:normal;font-weight:${weight};font-display:swap;src:url('${Asset.fromModule(file).uri}') format('truetype');}`,
  )
    .concat(serif)
    .join('\n');
  const style = document.createElement('style');
  style.setAttribute('data-app-fonts', '');
  style.textContent = css;
  document.head.appendChild(style);
}
