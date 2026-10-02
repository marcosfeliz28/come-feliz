import { Asset } from 'expo-asset';

/**
 * On the web the font files are declared once, as one family with its weights, so a `fontWeight`
 * picks the right file (the same as on Android and iOS).
 */
const FILES: [number, number][] = [
  [400, require('../../assets/fonts/PlusJakartaSans-Regular.ttf')],
  [500, require('../../assets/fonts/PlusJakartaSans-Medium.ttf')],
  [600, require('../../assets/fonts/PlusJakartaSans-SemiBold.ttf')],
  [700, require('../../assets/fonts/PlusJakartaSans-Bold.ttf')],
  [800, require('../../assets/fonts/PlusJakartaSans-ExtraBold.ttf')],
];

let done = false;

export function loadAppFonts(): void {
  if (done || typeof document === 'undefined') return;
  done = true;
  const css = FILES.map(
    ([weight, file]) =>
      `@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:${weight};font-display:swap;src:url('${Asset.fromModule(file).uri}') format('truetype');}`,
  ).join('\n');
  const style = document.createElement('style');
  style.setAttribute('data-app-fonts', '');
  style.textContent = css;
  document.head.appendChild(style);
}
