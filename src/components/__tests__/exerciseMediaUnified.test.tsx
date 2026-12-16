/// <reference types="jest" />
/*
 * Media audit of 7 December 2026 (docs/medios/HUECOS-UNIFICACION.md): the detail (Sw15ExerciseMedia) and the routine in
 * progress (OwnExerciseMedia) resolve the same media. H1: the 28 cf-sw15-* show their approved pair in the routine. H2: a
 * clip under review is held back on both screens and its photos show instead (the passing presenter's clip where there is
 * one). H4: no two «image unavailable» boxes next to a video. H5: reduce motion shows the video's still in the detail.
 */
import { Image } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { bundledExerciseMedia } from '../../data/exerciseMediaBundled';
import { MEDIA_PROVISIONAL, SELECTION_POSES, SELECTION_VIDEO_IDS } from '../../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { ownVideoMedia } from '../../data/ownVideoMedia';
import { PASSING_VARIANTS, VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import i18n from '../../i18n';
import { guideVideo, linkedExerciseVideo, ownExerciseVideo, videoUnderReview } from '../../lib/exerciseVideos';
import { ownExercise } from '../../lib/ownExercises';
import { sw15ApprovedPoses, sw15ExercisePoses } from '../../lib/sw15ExerciseDetail';
import { OwnExerciseMedia } from '../OwnExerciseMedia';
import { Sw15ExerciseMedia } from '../Sw15ExerciseMedia';

let mockReduced = false;
jest.mock('../../lib/motion', () => ({ useReducedMotion: () => mockReduced }));
jest.mock('../ExerciseDemo', () => ({
  ExerciseDemo: (props: { media: unknown }) => jest.requireActual<typeof import('react')>('react').createElement('MockDemo', props),
  useDemoSlot: () => ({ active: null, play: jest.fn(), stop: jest.fn() }),
}));

/**
 * The 21 RETENIDO clips of Dot's audit (matrix column estado_video = retained); REPLACED are the 6 that got a new approved
 * video from the Higgsfield selection (7 December 2026; abdominal-en-maquina from Dot's tanda 2) and so left the list. The dumbbell RDL was suppressed before.
 */
const REPLACED = ['toques-de-talon', 'estiramiento-de-pantorrilla-en-pared', 'extension-de-cadera-en-maquina', 'caminata-con-mancuernas', 'jumping_jack', 'abdominal-en-maquina'];
const RETAINED = [
  'patada-de-gluteo-en-cuatro', 'extension-de-cadera-en-maquina', 'peso-muerto-rumano-en-smith', 'curl-femoral-sentado',
  'pantorrilla-en-maquina-sentado', 'pantorrilla-en-maquina-de-pie', 'extension-de-triceps-en-maquina', 'bicho-muerto',
  'plancha-lateral-corta', 'toques-de-talon', 'abdominal-en-maquina', 'rotacion-de-torso-en-maquina', 'rodar-barra-desde-rodillas',
  'estiramiento-de-pantorrilla-en-pared', 'paso-lateral-en-semisentadilla', 'remo-inclinado-con-mancuernas', 'press-vertical-con-barra',
  'estiramiento-de-pecho-en-marco', 'levantarse-del-piso-sin-salto', 'caminata-con-mancuernas', 'jumping_jack',
];

let view: ReactTestRenderer | null = null;
const render = async (element: React.ReactElement) => {
  await act(async () => {
    view = create(element);
  });
  return view!.root;
};
const text = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(text).join(''));
const sources = (root: ReactTestInstance) => root.findAllByType(Image).map((n) => n.props.source as unknown);
const demos = (root: ReactTestInstance) => root.findAll((n) => (n.type as unknown) === 'MockDemo');

beforeAll(async () => {
  await i18n.changeLanguage('es');
});
afterEach(() => {
  act(() => view?.unmount());
  view = null;
  mockReduced = false;
});

describe('the single list of videos under review', () => {
  it('holds exactly the 15 retained clips without a new approved video and the dumbbell RDL, each a real exercise with a linked video', () => {
    expect(RETAINED).toHaveLength(21);
    expect([...REPLACED].sort()).toEqual(RETAINED.filter((id) => SELECTION_VIDEO_IDS.includes(id)).sort());
    expect([...VIDEOS_UNDER_REVIEW].sort()).toEqual([...RETAINED.filter((id) => !REPLACED.includes(id)), 'peso-muerto-rumano-con-mancuernas'].sort());
    for (const id of VIDEOS_UNDER_REVIEW) {
      expect([id, ownExercise(id)?.id]).toEqual([id, id]);
      expect([id, linkedExerciseVideo(id, 'marcos') !== null]).toEqual([id, true]);
    }
  });

  it('the detail and the routine get no clip and say «under review»; the guide keeps its clip (lead to decide)', () => {
    for (const id of VIDEOS_UNDER_REVIEW) {
      if (PASSING_VARIANTS[id]) continue;
      expect([id, ownExerciseVideo(id, 'marcos'), ownExerciseVideo(id, 'mujer')]).toEqual([id, null, null]);
      expect([id, videoUnderReview(id, 'marcos')]).toEqual([id, true]);
    }
    // jumping_jack plays its new approved selection clip in the guide too (not the old package clip, which is no longer bundled).
    expect(guideVideo('jumping_jack', 'marcos')).toBe(ownVideoMedia.jumping_jack);
    expect(guideVideo('jumping_jack', 'mujer')).toBe(ownVideoMedia.jumping_jack);
    expect(guideVideo('jumping_jack', 'marcos')).toBe(linkedExerciseVideo('jumping_jack', 'marcos'));
    expect(bundledExerciseMedia['saltos-tijera']).toBeUndefined();
    expect(guideVideo('squat', 'marcos')).not.toBeNull();
    expect(ownExerciseVideo('curl-martillo', 'marcos')).not.toBeNull();
    expect(videoUnderReview('curl-martillo', 'marcos')).toBe(false);
  });

  it('plancha lateral con rodillas plays the clip that passed (mujer), for either presenter choice', () => {
    expect(PASSING_VARIANTS).toEqual({ 'plancha-lateral-corta': 'mujer' });
    const passing = bundledExerciseMedia['plancha-lateral-rodillas']!.mujer;
    expect(ownExerciseVideo('plancha-lateral-corta', 'marcos')).toBe(passing);
    expect(ownExerciseVideo('plancha-lateral-corta', 'mujer')).toBe(passing);
    expect(videoUnderReview('plancha-lateral-corta', 'marcos')).toBe(false);
  });
});

describe('routine in progress (OwnExerciseMedia)', () => {
  it('H1: every cf-sw15-* shows its approved start/end pair, at the photo’s own proportions', async () => {
    const ids = Object.keys(SW15_APPROVED_CATALOG_POSES).filter((id) => id.startsWith('cf-sw15-'));
    expect(ids).toHaveLength(28);
    for (const id of ids) {
      const root = await render(<OwnExerciseMedia id={id} label={id} />);
      const pair = SW15_APPROVED_CATALOG_POSES[id]!;
      if ((SELECTION_VIDEO_IDS.includes(id) || ownVideoMedia[id] !== undefined) && !MEDIA_PROVISIONAL[id]?.video) {
        // An approved (non-provisional) video (selection or own library, serie 77 front squat, hack squat, one-arm pulldown): the routine plays it.
        expect([id, demos(root).map((d) => d.props.media)]).toEqual([id, [ownVideoMedia[id]]]);
        act(() => view?.unmount());
        view = null;
        continue;
      }
      // A Dot pair wins by id over the earlier approved pair (decision of 10 Dec 2026): cf-sw15-cable-curl and cf-sw15-concentration-curl.
      const shown = SELECTION_POSES[id] ?? pair;
      expect([id, sources(root)]).toEqual([id, [shown.start.source, shown.end.source]]);
      expect(root.findAllByType(Image)[0]!.props.style.aspectRatio).toBe(shown.start.aspectRatio);
      act(() => view?.unmount());
      view = null;
    }
  });

  it('a provisional (3D violet) video with an approved photo pair is replaced by the photos in the routine', async () => {
    const ids = Object.keys(MEDIA_PROVISIONAL).filter((id) => MEDIA_PROVISIONAL[id]!.video && sw15ApprovedPoses(id));
    // Decision of Dot's revision B (16 Dec 2026): only these two stay «con reserva» (redone on 18 Dec); the other three show their video.
    expect([...ids].sort()).toEqual(['cf-sw15-step-ups', 'extension-de-cadera-en-maquina']);
    for (const id of ids) {
      for (const reduced of [false, true]) {
        mockReduced = reduced;
        const root = await render(<OwnExerciseMedia id={id} label={id} />);
        const pair = sw15ApprovedPoses(id)!;
        expect([id, reduced, demos(root)]).toEqual([id, reduced, []]);
        expect([id, reduced, sources(root)]).toEqual([id, reduced, [pair.start.source, pair.end.source]]);
        act(() => view?.unmount());
        view = null;
      }
    }
  });

  it('revision B (16 Dec 2026): the lateral walk, the close-grip press and the heel taps show their video in the routine, with and without reduced motion', async () => {
    for (const id of ['cf-sw15-banded-lateral-walk', 'press-cerrado-con-barra', 'toques-de-talon']) {
      expect([id, MEDIA_PROVISIONAL[id]?.video]).toEqual([id, undefined]);
      const media = ownVideoMedia[id]!;
      expect([id, media]).not.toEqual([id, undefined]);
      for (const reduced of [false, true]) {
        mockReduced = reduced;
        const root = await render(<OwnExerciseMedia id={id} label={id} />);
        // Normal motion: the player. Reduced motion: only the clip's still, never the photo pair (and no player).
        expect([id, reduced, demos(root).map((d) => d.props.media)]).toEqual([id, reduced, reduced ? [] : [media]]);
        expect([id, reduced, sources(root)]).toEqual([id, reduced, reduced ? [media.poster] : []]);
        act(() => view?.unmount());
        view = null;
      }
    }
    expect(MEDIA_PROVISIONAL['toques-de-talon']).toEqual({ photos: 'diferencia-sutil' });
    for (const id of ['cf-sw15-step-ups', 'extension-de-cadera-en-maquina']) {
      for (const reduced of [false, true]) {
        mockReduced = reduced;
        const root = await render(<OwnExerciseMedia id={id} label={id} />);
        const pair = sw15ApprovedPoses(id)!;
        expect([id, reduced, demos(root)]).toEqual([id, reduced, []]);
        expect([id, reduced, sources(root)]).toEqual([id, reduced, [pair.start.source, pair.end.source]]);
        act(() => view?.unmount());
        view = null;
      }
    }
  });

  it('the detail keeps the provisional video below the photos', async () => {
    const root = await render(<Sw15ExerciseMedia id="cf-sw15-step-ups" label="Step-ups" locale="es" />);
    expect(demos(root).map((d) => d.props.media)).toEqual([ownVideoMedia['cf-sw15-step-ups']]);
    expect(sources(root)).toEqual([sw15ExercisePoses('cf-sw15-step-ups')!.start.source, sw15ExercisePoses('cf-sw15-step-ups')!.end.source]);
  });

  it('H2: a clip under review is not played; its approved photos show with «Video en revisión»', async () => {
    const root = await render(<OwnExerciseMedia id="bicho-muerto" label="Bicho muerto" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([SELECTION_POSES['bicho-muerto']!.start.source, SELECTION_POSES['bicho-muerto']!.end.source]);
    expect(text(root)).toContain('Video en revisión');
  });

  it('H2: the dumbbell RDL no longer plays in the routine; its approved photos show', async () => {
    const root = await render(<OwnExerciseMedia id="peso-muerto-rumano-con-mancuernas" label="RDL" />);
    const pair = sw15ExercisePoses('peso-muerto-rumano-con-mancuernas')!;
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([pair.start.source, pair.end.source]);
  });

  it('a good video still plays, and with reduce motion only its still shows', async () => {
    let root = await render(<OwnExerciseMedia id="curl-con-barra" label="Curl" />);
    expect(demos(root)).toHaveLength(1);
    act(() => view?.unmount());
    mockReduced = true;
    root = await render(<OwnExerciseMedia id="curl-con-barra" label="Curl" />);
    expect(sources(root)).toEqual([ownVideoMedia['curl-con-barra']!.poster]);
  });
});

describe('exercise detail (Sw15ExerciseMedia)', () => {
  it('H2: a retained clip is hidden and its photos fill the start/end boxes, never an empty block', async () => {
    let root = await render(<Sw15ExerciseMedia id="patada-de-gluteo-en-cuatro" label="Patada" locale="es" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([SELECTION_POSES['patada-de-gluteo-en-cuatro']!.start.source, SELECTION_POSES['patada-de-gluteo-en-cuatro']!.end.source]);
    expect(text(root)).toContain('Video en revisión');
    expect(text(root)).not.toContain('Imagen no disponible');
    act(() => view?.unmount());
    // Without approved photos, the own stills still fill the boxes.
    root = await render(<Sw15ExerciseMedia id="paso-lateral-en-semisentadilla" label="Paso lateral" locale="es" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([...OWN_EXERCISE_STILLS['paso-lateral-en-semisentadilla']!]);
    expect(text(root)).toContain('Video en revisión');
    expect(text(root)).not.toContain('Imagen no disponible');
  });

  it('variant: plancha lateral con rodillas plays the mujer clip, without the review notice', async () => {
    const root = await render(<Sw15ExerciseMedia id="plancha-lateral-corta" label="Plancha lateral" locale="es" />);
    expect(demos(root).map((d) => d.props.media)).toEqual([bundledExerciseMedia['plancha-lateral-rodillas']!.mujer]);
    expect(text(root)).not.toContain('Video en revisión');
  });

  it.each(['lunge', 'superman', 'walk'])('H4: %s shows its video alone, without two «Imagen no disponible»', async (id) => {
    const root = await render(<Sw15ExerciseMedia id={id} label={id} locale="es" />);
    expect(demos(root)).toHaveLength(1);
    expect(text(root)).not.toContain('Imagen no disponible');
  });

  it('jumping_jack (new approved photos and video) shows both, without the review notice or placeholders', async () => {
    const root = await render(<Sw15ExerciseMedia id="jumping_jack" label="Saltos" locale="es" />);
    expect(demos(root).map((d) => d.props.media)).toEqual([ownVideoMedia.jumping_jack]);
    expect(sources(root)).toEqual([SELECTION_POSES.jumping_jack!.start.source, SELECTION_POSES.jumping_jack!.end.source]);
    expect(text(root)).not.toContain('Imagen no disponible');
    expect(text(root)).not.toContain('Video en revisión');
  });

  it('superman (no approved photos, a good video) keeps the video alone', async () => {
    const root = await render(<Sw15ExerciseMedia id="superman" label="Superman" locale="es" />);
    expect(SELECTION_POSES.superman).toBeUndefined();
    expect(sources(root)).toEqual([]);
    expect(demos(root)).toHaveLength(1);
  });

  it('H5: with reduce motion the detail shows the video’s still instead of dropping the block', async () => {
    mockReduced = true;
    const root = await render(<Sw15ExerciseMedia id="lunge" label="Zancada" locale="es" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([SELECTION_POSES.lunge!.start.source, SELECTION_POSES.lunge!.end.source, bundledExerciseMedia.zancada!.marcos.poster]);
    expect(text(root)).not.toContain('Imagen no disponible');
  });
});

describe('the Higgsfield selection on both screens', () => {
  const stills = new Set(Object.values(OWN_EXERCISE_STILLS).flat());

  it('every exercise with a selection pair shows it in the detail (with «Inicio/Final» alt text), never a mannequin still', async () => {
    // The ids of Dot's new exercises wait for their ficha (no name, nothing to show) and are left out until it lands.
    const ids = Object.keys(SELECTION_POSES).filter((id) => ownExercise(id));
    expect(ids.length).toBeGreaterThanOrEqual(56); // the 53 of the Higgsfield selection + the 3 Dot replacements
    for (const id of ids) {
      const pair = SELECTION_POSES[id]!;
      const root = await render(<Sw15ExerciseMedia id={id} label={id} locale="es" />);
      const images = root.findAllByType(Image);
      expect([id, images.slice(0, 2).map((n) => n.props.source as unknown)]).toEqual([id, [pair.start.source, pair.end.source]]);
      expect([id, images.some((n) => stills.has(n.props.source))]).toEqual([id, false]);
      const name = ownExercise(id)!.name.es;
      expect([id, images[0]!.props.accessibilityLabel, images[1]!.props.accessibilityLabel]).toEqual([id, `Inicio: ${name}.`, `Final: ${name}.`]);
      act(() => view?.unmount());
      view = null;
    }
  });

  it('the routine in progress shows the selection video or pair, never a mannequin still', async () => {
    for (const id of new Set([...Object.keys(SELECTION_POSES).filter((x) => ownExercise(x)), ...SELECTION_VIDEO_IDS])) {
      for (const reduced of [false, true]) {
        mockReduced = reduced;
        const root = await render(<OwnExerciseMedia id={id} label={id} />);
        expect([id, reduced, sources(root).some((s) => stills.has(s as never))]).toEqual([id, reduced, false]);
        const provisional = MEDIA_PROVISIONAL[id]?.video !== undefined && sw15ApprovedPoses(id) !== null;
        const media = provisional ? null : ownExerciseVideo(id, 'marcos');
        if (media) {
          expect([id, reduced ? sources(root) : demos(root).map((d) => d.props.media)]).toEqual([id, reduced ? [media.poster] : [media]]);
        } else {
          expect([id, sources(root)]).toEqual([id, [sw15ExercisePoses(id)!.start.source, sw15ExercisePoses(id)!.end.source]]);
        }
        act(() => view?.unmount());
        view = null;
      }
    }
  });
});

describe('QA 41: the 12 own exercises that still showed the drawn mannequin', () => {
  // Real photo pairs found through the canonical alias (or their own approved pair).
  const VIA_ALIAS: [string, string][] = [
    ['flexion-en-el-piso', 'pushup'],
    ['plancha-en-antebrazos', 'plank'],
    ['puente-de-gluteos', 'glute_bridge'],
    ['sentadilla-al-aire', 'squat'],
    ['peso-muerto-con-barra', 'peso-muerto-con-barra'],
    ['peso-muerto-rumano-con-mancuernas', 'peso-muerto-rumano-con-mancuernas'],
  ];
  it.each(VIA_ALIAS)('%s resolves the real photo pair of %s, never the mannequin', async (id, canonical) => {
    const real = sw15ApprovedPoses(id)!;
    expect(real).toBeTruthy();
    expect(sw15ApprovedPoses(canonical)).toEqual(real);
    const root = await render(<Sw15ExerciseMedia id={canonical} label={id} locale="es" />);
    expect(sources(root).slice(0, 2)).toEqual([real.start.source, real.end.source]);
    const stills = OWN_EXERCISE_STILLS[id] ?? OWN_EXERCISE_STILLS[canonical] ?? [];
    for (const still of stills) expect(sources(root)).not.toContain(still);
  });

  // No real photos yet (stage 2), but a real video: the video stands alone, without the mannequin.
  it.each(['caminata-con-mancuernas', 'elevacion-de-rodillas-en-estacion', 'remo-en-maquina-con-apoyo', 'sentadilla-con-barra'])(
    '%s shows its video without the mannequin stills',
    async (id) => {
      expect(sw15ApprovedPoses(id)).toBeNull();
      expect(ownExerciseVideo(id, 'marcos')).not.toBeNull();
      const root = await render(<Sw15ExerciseMedia id={id} label={id} locale="es" />);
      expect(demos(root)).toHaveLength(1);
      for (const still of OWN_EXERCISE_STILLS[id]!) expect(sources(root)).not.toContain(still);
      expect(text(root)).not.toContain('Imagen no disponible');
    },
  );

  it('with no real photo and no playable video the stills stay (paso lateral; levantarse is held back for review)', async () => {
    for (const id of ['paso-lateral-en-semisentadilla', 'levantarse-del-piso-sin-salto']) {
      expect(ownExerciseVideo(id, 'marcos')).toBeNull();
      const root = await render(<Sw15ExerciseMedia id={id} label={id} locale="es" />);
      expect(sources(root)).toEqual([...OWN_EXERCISE_STILLS[id]!]);
      act(() => view?.unmount());
    }
  });
});

describe('QA 41: «Video en revisión» in every build (the presenters’ AI-generated clips ship in store builds too, 7 Dec 2026)', () => {
  it('the real module is the only one: no store stand-in, so the notice shows in every build', () => {
    expect(videoUnderReview('patada-de-gluteo-en-cuatro', 'marcos')).toBe(true);
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { FILES } = require('../../../metro.store-stubs.js') as { FILES: string[] };
    expect(FILES).not.toContain('exerciseMediaBundled.ts');
  });
});
