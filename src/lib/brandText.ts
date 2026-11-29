/**
 * The strings of «COME FELIZ». The capitals are written in JS, never with `textTransform: 'uppercase'`: on Android a text with
 * nested runs and `textTransform` was not re-measured after a theme change, and «FELIZ» was cut off until the app restarted
 * (29 Nov 2026, Hoy right after switching Appearance to Oscuro).
 */

/** The name in capitals, as one string. */
export function brandCaps(name: string): string {
  return name.toLocaleUpperCase();
}

/** The two runs of the split brand: the first word, and the rest with its leading space (so the runs join into «COME FELIZ»). */
export function brandSplit(name: string): { first: string; rest: string } {
  const [first = '', ...rest] = brandCaps(name).split(' ');
  return { first, rest: rest.length ? ` ${rest.join(' ')}` : '' };
}
