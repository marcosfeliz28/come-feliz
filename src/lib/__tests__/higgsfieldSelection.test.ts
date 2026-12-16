/// <reference types="jest" />
/*
 * The owner-approved Higgsfield selection (curation of 7 December 2026; scripts/migrate-higgsfield-selection.js): every
 * exercise in it resolves to its new media on every screen, the files match the provenance manifest byte for byte, the 31
 * pairs approved earlier are never replaced, rejected assets stay out, and the videos ship in every build (QA and store) through src/data/ownVideoMedia.ts.
 */
import dotManifest from '../../../assets/exercises/dot-2026-12/manifest.json';
import manifest from '../../../assets/exercises/higgsfield-selection/manifest.json';
import { MEDIA_PROVISIONAL, SELECTION_POSES, SELECTION_VIDEO_IDS } from '../../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { ownVideoMedia } from '../../data/ownVideoMedia';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import { exerciseThumb } from '../exerciseThumb';
import { linkedExerciseVideo, ownExerciseVideo, videoUnderReview } from '../exerciseVideos';
import { ownExercise } from '../ownExercises';
import { sw15ExerciseId, sw15ExercisePoses } from '../sw15ExerciseDetail';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, enc?: string): string & Uint8Array; existsSync(p: string): boolean; statSync(p: string): { size: number } };
const path = require('node:path') as { join(...parts: string[]): string };
const crypto = require('node:crypto') as { createHash(a: string): { update(d: Uint8Array): { digest(e: string): string } } };
const { FILES: STORE_STUBBED } = require('../../../metro.store-stubs.js') as { FILES: string[] };
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = process.cwd();
const sha256 = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');

type Out = { output: string; output_sha256: string; bytes: number; width: number; height: number };
/** A curated download names its CDN URL; a clip delivered by Dot into the repo (tanda 2, 7 Dec 2026) names its delivery folder and rights. */
type Source = { generation_id: string; source_url?: string; source?: string; rights?: string; source_sha256: string | null; input_sha256: string };
type Entry = {
  photos?: { provisional: boolean; provisional_reason?: string; start: Out & Source & { verdict: string }; end: Out & Source & { verdict: string }; thumb: Out };
  video?: Out & Source & { verdict: string; provisional: boolean; provisional_reason?: string; duration: number; poster: Out; list_thumb: Out };
};
const exercises = manifest.exercises as Record<string, Entry>;
const ids = Object.keys(exercises);
const photoIds = ids.filter((id) => exercises[id]!.photos);
const videoIds = ids.filter((id) => exercises[id]!.video);
/** Dot (ChatGPT) pairs of 2026-12 (scripts/exercise-photos/apply.mjs; rules in dotPhotos.test.ts) win by id over the selection's photos. */
const dotIds = Object.keys(dotManifest.exercises).filter((id) => !(dotManifest.exercises as unknown as Record<string, { photos: { restored_previous?: unknown } }>)[id]!.photos.restored_previous);

/** The 31 pairs approved before the selection (squat, the two deadlifts, 28 cf-sw15-*): never replaced. */
const EARLIER = ['squat', 'peso-muerto-con-barra', 'peso-muerto-rumano-con-mancuernas', ...Object.keys(SW15_APPROVED_CATALOG_POSES)];

describe('Higgsfield selection: manifest and files', () => {
  it('migrates 53 photo pairs and 10 videos, the same ones the generated registry names', () => {
    expect(photoIds).toHaveLength(53);
    expect(videoIds).toHaveLength(10);
    expect(Object.keys(SELECTION_POSES).sort()).toEqual([...new Set([...photoIds, ...dotIds])].sort());
    expect([...SELECTION_VIDEO_IDS].sort()).toEqual([...videoIds].sort());
  });

  it('every output exists and matches its SHA-256; photos stay near 250 KB at <= 1600 px, videos under 2 MB at 720p', () => {
    for (const id of ids) {
      const { photos, video } = exercises[id]!;
      const outs: Out[] = [...(photos ? [photos.start, photos.end, photos.thumb] : []), ...(video ? [video, video.poster, video.list_thumb] : [])];
      for (const out of outs) {
        expect([out.output, fs.existsSync(path.join(ROOT, out.output))]).toEqual([out.output, true]);
        expect([out.output, sha256(out.output), fs.statSync(path.join(ROOT, out.output)).size]).toEqual([out.output, out.output_sha256, out.bytes]);
      }
      if (photos) {
        for (const pose of [photos.start, photos.end]) {
          expect(pose.output.endsWith('.webp')).toBe(true);
          expect(Math.max(pose.width, pose.height)).toBeLessThanOrEqual(1600);
          expect(pose.bytes).toBeLessThan(270_000);
        }
        expect(Math.max(photos.thumb.width, photos.thumb.height)).toBeLessThanOrEqual(384);
      }
      if (video) {
        expect(video.width).toBeLessThanOrEqual(1280);
        expect(video.bytes).toBeLessThan(2_000_000);
        expect(video.poster.output.endsWith('.webp')).toBe(true);
      }
    }
  });

  it('records provenance for every asset: Higgsfield generation id, source URL or delivery folder, source and input hashes, an approving verdict', () => {
    const sources: (Source & { verdict: string })[] = ids.flatMap((id) => {
      const { photos, video } = exercises[id]!;
      return [...(photos ? [photos.start, photos.end] : []), ...(video ? [video] : [])];
    });
    for (const s of sources) {
      expect(s.generation_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
      if (s.source_url === undefined) {
        expect(s.source).toMatch(/^docs\/entregas-dot\/\d{4}-\d{2}-\d{2}\/.+\/ \(rama chatgpt\/entrega-total; registro\.csv\)$/);
        expect(s.rights).toBe('generado con IA (Higgsfield) por encargo de Marcos');
      } else {
        expect(s.source_url).toMatch(new RegExp(`^https://[a-z0-9.]+\\.cloudfront\\.net/.+${s.generation_id}\\.(png|webp|mp4)$`));
      }
      expect(s.source_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(s.input_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(s.verdict).toMatch(/^APROBAR/);
    }
  });

  it('flags every «con reserva» asset as provisional, and the registry lists exactly those', () => {
    const expected: Record<string, { photos?: string; video?: string }> = {};
    for (const id of ids) {
      const { photos, video } = exercises[id]!;
      expect(photos?.provisional ?? false).toBe(/RESERVA/.test(`${photos?.start.verdict} ${photos?.end.verdict}`));
      expect(video?.provisional ?? false).toBe(/RESERVA/.test(video?.verdict ?? ''));
      // a Dot pair wins by id (higgsfieldSelection.ts is generated that way), so the old photo's flag no longer applies
      if (photos?.provisional && !(id in (dotManifest.exercises as Record<string, unknown>))) expected[id] = { ...expected[id], photos: photos.provisional_reason };
      if (video?.provisional) expected[id] = { ...expected[id], video: video.provisional_reason };
    }
    expect(MEDIA_PROVISIONAL).toEqual(expected);
    // The 3D violet photos are included for now and flagged (the lateral raise lost its flag: a real Dot photo replaced it on 2026-12-11).
    for (const id of ['glute_bridge', 'sentadilla-goblet']) expect(MEDIA_PROVISIONAL[id]?.photos).toBe('cgi-violeta');
    expect(MEDIA_PROVISIONAL['elevacion-lateral-con-mancuernas']).toBeUndefined();
  });

  it('the Higgsfield selection never touches the 31 earlier pairs (only a Dot decision=reemplazar does, and then it wins by id), and leaves the rejected photos out', () => {
    expect(EARLIER).toHaveLength(31);
    for (const id of EARLIER) expect([id, exercises[id]?.photos]).toEqual([id, undefined]);
    const dot = dotManifest.exercises as unknown as Record<string, { photos: { decision: string; replaces: string | null } }>;
    for (const id of EARLIER) {
      if (SELECTION_POSES[id]) expect([id, dot[id]?.photos.decision, dot[id]?.photos.replaces]).toEqual([id, 'reemplazar', 'previa']);
    }
    for (const id of ['superman', 'levantarse-del-piso-sin-salto']) expect([id, SELECTION_POSES[id]]).toEqual([id, undefined]);
  });

  it('ships the photos and the videos in every build: the selection is own media, not RepDB (owner, QA 41)', () => {
    expect(STORE_STUBBED).not.toContain('ownVideoMedia.ts');
    expect(STORE_STUBBED).not.toContain('videoThumbs.ts');
    expect(STORE_STUBBED).not.toContain('higgsfieldSelection.ts');
    const generated = fs.readFileSync(path.join(ROOT, 'src/data/higgsfieldSelection.ts'), 'utf8');
    expect(generated).not.toMatch(/\.mp4'/);
  });
});

describe('Higgsfield selection: every exercise resolves to its new media', () => {
  it.each(photoIds)('%s: detail, routine and lists use the approved pair, never the mannequin still', (id) => {
    const pair = SELECTION_POSES[id]!;
    expect(sw15ExerciseId(id)).toBe(id);
    const poses = sw15ExercisePoses(id)!;
    expect([poses.start.source, poses.end.source]).toEqual([pair.start.source, pair.end.source]);
    expect([poses.start.aspectRatio, poses.end.aspectRatio]).toEqual([pair.start.aspectRatio, pair.end.aspectRatio]);
    const name = ownExercise(id)!.name;
    expect(poses.start.alt).toEqual({ es: `Inicio: ${name.es}.`, en: `Start: ${name.en}.` });
    expect(poses.end.alt).toEqual({ es: `Final: ${name.es}.`, en: `End: ${name.en}.` });
    expect(exerciseThumb(id)).toBe(pair.thumb);
    const stills = OWN_EXERCISE_STILLS[id];
    if (stills) {
      expect(poses.start.source).not.toBe(stills[0]);
      expect(exerciseThumb(id)).not.toBe(stills[0]);
    }
  });

  it.each(videoIds)('%s: plays its new video for both presenters, not held back under review', (id) => {
    expect(VIDEOS_UNDER_REVIEW.has(id)).toBe(false);
    for (const character of ['marcos', 'mujer'] as const) {
      expect(linkedExerciseVideo(id, character)).toBe(ownVideoMedia[id]);
      expect(ownExerciseVideo(id, character)).toBe(ownVideoMedia[id]);
      expect(videoUnderReview(id, character)).toBe(false);
    }
    expect(ownVideoMedia[id]).toBeDefined();
  });
});
