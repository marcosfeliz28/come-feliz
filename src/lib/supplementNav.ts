/** Is the supplements list ("supplements" route) already somewhere in the root stack? */
export function listIsInStack(state: { routes?: readonly { name: string }[] } | null | undefined): boolean {
  return !!state?.routes?.some((r) => r.name === 'supplements');
}

type Nav = { dismissTo: (href: '/supplements') => void; replace: (href: '/supplements') => void };

/**
 * «Explorar suplementos» from an entry. QA 42: `navigate` pushed a second copy of the list over the entry, so Back
 * showed the entry, then the first list, and only the third Back reached Coach.
 * - List already in the stack (Coach > lista > ficha): pop back to that list, so one Back reaches Coach.
 * - No list in the stack (deep link, or entry opened from «Relacionados» with no list): replace the entry with the
 *   list, so Back goes to whatever was under it (never back to the entry we just left).
 */
export function openSupplementList(nav: Nav, inStack: boolean): void {
  if (inStack) nav.dismissTo('/supplements');
  else nav.replace('/supplements');
}
