import { ZONES_BY_SIDE } from '../BodyMap';
import { muscleChoices } from '../../lib/workoutSelection';

// The zone chips under the 3D atlas use the same zones as the 2D map. Each one must lead to muscles of its side.
describe('zone chips under the 3D atlas', () => {
  it.each(['front', 'back'] as const)('every zone of the %s map names at least one muscle of that side', (side) => {
    for (const zone of ZONES_BY_SIDE[side]) {
      expect(muscleChoices(side, zone).length).toBeGreaterThan(0);
    }
  });
});
