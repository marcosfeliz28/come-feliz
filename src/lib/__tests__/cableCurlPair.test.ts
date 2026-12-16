/// <reference types="jest" />
/*
 * Revision B of Dot (16 Dec 2026): the cable curl (cf-sw15-cable-curl) asks for a straight bar, both palms up, low pulley, and the
 * Dot pair of 10 Dec showed a single-hand handle (a different, unilateral variant). Only for this id the earlier sw15-approved set
 * (1596x1064, thumb 384x256) shows again, in the list, the detail and the routine, all three from the same set.
 */
import dotManifest from '../../../assets/exercises/dot-2026-12/manifest.json';
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { exerciseThumb, libraryRowThumb } from '../exerciseThumb';
import { sw15ApprovedPoses, sw15ExercisePoses } from '../sw15ExerciseDetail';

const ID = 'cf-sw15-cable-curl';
const approved = SW15_APPROVED_CATALOG_POSES[ID]!;

describe('cf-sw15-cable-curl uses the sw15-approved set (barra recta, ambas manos)', () => {
  it('the selection no longer holds a Dot pair for it, and the manifest keeps the history of the replacement', () => {
    expect(SELECTION_POSES[ID]).toBeUndefined();
    const photos = (dotManifest.exercises as unknown as Record<string, { photos: { decision: string; decision_date: string; start: { output: string }; restored_previous?: { date: string; pair: string; reason: string } } }>)[ID]!.photos;
    expect([photos.decision, photos.decision_date]).toEqual(['reemplazar', '2026-12-10']);
    expect(photos.start.output).toBe('assets/exercises/dot-2026-12/cf-sw15-cable-curl-start.webp');
    expect(photos.restored_previous?.date).toBe('2026-12-16');
    expect(photos.restored_previous?.pair).toContain('assets/exercises/sw15-approved/cf-sw15-cable-curl-');
  });

  it('detail and routine pair: the three images are the same horizontal set at its native ratio', () => {
    for (const fn of [sw15ApprovedPoses, sw15ExercisePoses]) {
      const pair = fn(ID)!;
      expect([pair.start.source, pair.end.source]).toEqual([approved.start.source, approved.end.source]);
      expect([pair.start.aspectRatio, pair.end.aspectRatio]).toEqual([1596 / 1064, 1596 / 1064]);
    }
    expect(approved.start.alt.es).toMatch(/barra recta/);
  });

  it('list thumbnails are the thumbnail of that same set', () => {
    expect(exerciseThumb(ID)).toBe(approved.thumb);
    expect(libraryRowThumb(ID)).toBe(approved.thumb);
  });
});
