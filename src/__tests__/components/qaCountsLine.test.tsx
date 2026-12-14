/**
 * Encargo 85, point 3: the QA-only line of Diagnóstico técnico with the counts of workout sets and diary entries.
 * The store side (the line is folded out) is covered by verify:store, which looks for QA_COUNTS_MARKER.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { QaCountsLine, QA_COUNTS_MARKER } from '../../components/QaCountsLine';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());

beforeEach(async () => {
  await openTestDb();
});
afterEach(() => closeTestDb());

test('shows the read-only counts on an empty database', async () => {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(<QaCountsLine />);
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  const text = JSON.stringify(tree.toJSON());
  expect(text).toContain(`${QA_COUNTS_MARKER} · Series: 0 · Comidas: 0`);
});
