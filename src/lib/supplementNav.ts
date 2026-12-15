type StackLike = { index?: number; routes: readonly { name: string }[] } | null | undefined;

/**
 * How many screens to pop from the current one to land on the supplements list that sits under it in THIS stack
 * (the screen's own navigator, read at tap time), or 0 when there is no list below. «Relacionados» can stack several
 * entries over the list, so we count entries instead of assuming one.
 * Do NOT use useRootNavigationState() for this: in expo-router it is a single «__root» route whose real stack is nested,
 * so a search of its routes never finds «supplements» (that was the bug: the list got duplicated).
 */
export function entriesAboveList(state: StackLike): number {
  if (!state) return 0;
  const top = state.index ?? state.routes.length - 1;
  for (let i = top - 1; i >= 0; i--) if (state.routes[i].name === 'supplements') return top - i;
  return 0;
}

/** Entries («supplement») stacked at the top of the stack, e.g. an entry plus the ones opened from «Relacionados». */
export function entriesAtTop(state: StackLike): number {
  if (!state) return 0;
  let n = 0;
  for (let i = (state.index ?? state.routes.length - 1); i >= 0 && state.routes[i].name === 'supplement'; i--) n++;
  return n;
}

type Nav = { dismiss: (count?: number) => void; replace: (href: '/supplements') => void };

/**
 * «Explorar suplementos» from an entry.
 * - List below in the stack (Coach > lista > ficha [> ficha relacionada...]): pop back to that list, so one Back reaches Coach.
 * - No list below (deep link, or entry opened from «Relacionados» with no list): replace the entry (and any entries stacked
 *   on it by «Relacionados») with the list, so Back goes to whatever was under them (never back to an entry).
 */
export function openSupplementList(nav: Nav, state: StackLike): void {
  const n = entriesAboveList(state);
  if (n > 0) nav.dismiss(n);
  else {
    // Entries opened from «Relacionados» with no list: drop the extra ones first so Back never lands on an entry.
    const extra = entriesAtTop(state) - 1;
    if (extra > 0) nav.dismiss(extra);
    nav.replace('/supplements');
  }
}
