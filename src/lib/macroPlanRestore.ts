import { sanitizeStoredMacroPlan, type PreviewPlan } from './personalizedMacros';

/**
 * Restores, at startup, the plan that fixes the macros (kv macroPlan, written by «Mi plan»). The read is asynchronous, so the
 * account can change (link, unlink, switch) while it is pending: `invalidate()` makes any read that started before the change
 * useless, and the stored plan also names its owner, so it only comes back for the same linked account (Dot QA 21-dic).
 */
export function createMacroPlanRestorer(deps: {
  read: () => Promise<unknown>;
  account: () => Promise<string | null>;
  hasOverlay: () => boolean;
  apply: (plan: PreviewPlan) => void;
}) {
  let epoch = 0;
  return {
    /** The account changed (or the screen left): a read in flight must not restore anything any more. */
    invalidate() {
      epoch += 1;
    },
    async run(): Promise<void> {
      const mine = epoch;
      try {
        const [raw, owner] = await Promise.all([deps.read(), deps.account()]);
        if (epoch !== mine || deps.hasOverlay()) return;
        const plan = sanitizeStoredMacroPlan(raw, owner);
        if (plan) deps.apply(plan);
      } catch {
        // Nothing is restored: the person edits their own macros until «Mi plan» decides again.
      }
    },
  };
}
