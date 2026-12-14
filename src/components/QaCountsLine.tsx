import { useEffect, useState } from 'react';

import { getDb } from '../db';
import { Small } from './ui';

/** Marker the tester reads with uiautomator; verify:store checks that no store bundle carries it. */
export const QA_COUNTS_MARKER = 'qa-conteos';

/**
 * QA builds only (EXPO_PUBLIC_QA_TIMINGS=1, guarded in src/app/diagnostics.tsx so Metro leaves this file out of store bundles):
 * one read-only line with how many workout sets and diary entries the phone holds, so QA can compare before and after
 * «Gestionar mis datos» (encargo 85, point 3). Counts only, no names or values; never part of the shared report.
 */
export function QaCountsLine() {
  const [line, setLine] = useState('');
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const db = await getDb();
        const count = async (table: string) => (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`))?.n ?? -1;
        const sets = await count('workout_sets');
        const meals = await count('entries');
        if (alive) setLine(`${QA_COUNTS_MARKER} · Series: ${sets} · Comidas: ${meals}`);
      } catch {
        if (alive) setLine(`${QA_COUNTS_MARKER} · error`);
      }
    })();
    return () => { alive = false; };
  }, []);
  return line ? <Small>{line}</Small> : null;
}
