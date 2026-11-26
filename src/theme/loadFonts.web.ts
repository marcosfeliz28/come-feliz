import { Asset } from 'expo-asset';

/**
 * On the web the two families are the official variable fonts (SIL OFL 1.1, assets/fonts/OFL-*.txt),
 * declared with a weight range so any `fontWeight` picks the right instance.
 */
const SANS = require('../../assets/fonts/IBMPlexSans-Variable.ttf');
const SERIF = require('../../assets/fonts/SourceSerif4-Variable.ttf');
const SHARE_SERIF = require('../../assets/fonts/DMSerifDisplay-Regular.ttf');

let done = false;

const face = (family: string, weight: string, file: number) =>
  `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url('${Asset.fromModule(file).uri}') format('truetype');}`;

export function loadAppFonts(): void {
  if (done || typeof document === 'undefined') return;
  done = true;
  const css = [face('IBM Plex Sans', '100 700', SANS), face('Source Serif 4', '200 900', SERIF), face('DM Serif Display', '400', SHARE_SERIF)].join('\n');
  const style = document.createElement('style');
  style.setAttribute('data-app-fonts', '');
  style.textContent = css;
  document.head.appendChild(style);
}
