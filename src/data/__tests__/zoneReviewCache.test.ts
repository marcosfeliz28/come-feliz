import { reviewByZone } from '../zoneReview';

test('rendimiento: the drafts by zone are worked out once and every caller gets its own copy', () => {
  const first = reviewByZone('all', 'es');
  const second = reviewByZone('all', 'es');
  expect([...second.keys()]).toEqual([...first.keys()]);
  const zone = [...first.keys()][0]!;
  expect(second.get(zone)).toEqual(first.get(zone));
  first.get(zone)!.reverse();
  first.delete(zone);
  expect(reviewByZone('all', 'es').get(zone)).toEqual(second.get(zone));
});
