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
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { ownVideoMedia } from '../../data/ownVideoMedia';
import { PASSING_VARIANTS, VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import i18n from '../../i18n';
import { guideVideo, linkedExerciseVideo, ownExerciseVideo, videoUnderReview } from '../../lib/exerciseVideos';
import { ownExercise } from '../../lib/ownExercises';
import { sw15ExercisePoses } from '../../lib/sw15ExerciseDetail';
import { OwnExerciseMedia } from '../OwnExerciseMedia';
import { Sw15ExerciseMedia } from '../Sw15ExerciseMedia';

let mockReduced = false;
jest.mock('../../lib/motion', () => ({ useReducedMotion: () => mockReduced }));
jest.mock('../ExerciseDemo', () => ({
  ExerciseDemo: (props: { media: unknown }) => jest.requireActual<typeof import('react')>('react').createElement('MockDemo', props),
  useDemoSlot: () => ({ active: null, play: jest.fn(), stop: jest.fn() }),
}));

/** The 21 RETENIDO clips of Dot's audit (matrix column estado_video = retained) and the dumbbell RDL suppressed before. */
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
  it('holds exactly the 21 retained clips and the dumbbell RDL, each a real exercise with a linked video', () => {
    expect([...VIDEOS_UNDER_REVIEW].sort()).toEqual([...RETAINED, 'peso-muerto-rumano-con-mancuernas'].sort());
    for (const id of VIDEOS_UNDER_REVIEW) {
      expect([id, ownExercise(id)?.id]).toEqual([id, id]);
      expect([id, linkedExerciseVideo(id, 'marcos') !== null]).toEqual([id, true]);
    }
  });

  it('no screen gets the clip: own lookup and guide lookup return null, and the screens say «under review»', () => {
    for (const id of VIDEOS_UNDER_REVIEW) {
      if (PASSING_VARIANTS[id]) continue;
      expect([id, ownExerciseVideo(id, 'marcos'), ownExerciseVideo(id, 'mujer')]).toEqual([id, null, null]);
      expect([id, videoUnderReview(id, 'marcos')]).toEqual([id, true]);
    }
    expect(guideVideo('jumping_jack', 'marcos')).toBeNull();
    expect(guideVideo('jumping_jack', 'mujer')).toBeNull();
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
      expect([id, sources(root)]).toEqual([id, [pair.start.source, pair.end.source]]);
      expect(root.findAllByType(Image)[0]!.props.style.aspectRatio).toBe(pair.start.aspectRatio);
      act(() => view?.unmount());
      view = null;
    }
  });

  it('H2: a clip under review is not played; the stills show with «Video en revisión»', async () => {
    const root = await render(<OwnExerciseMedia id="bicho-muerto" label="Bicho muerto" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([...OWN_EXERCISE_STILLS['bicho-muerto']!]);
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
  it('H2: a retained clip is hidden and its stills fill the start/end boxes, never an empty block', async () => {
    const root = await render(<Sw15ExerciseMedia id="patada-de-gluteo-en-cuatro" label="Patada" locale="es" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([...OWN_EXERCISE_STILLS['patada-de-gluteo-en-cuatro']!]);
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

  it('jumping_jack (no photos, clip under review) keeps the placeholders and says why: never an empty block', async () => {
    const root = await render(<Sw15ExerciseMedia id="jumping_jack" label="Saltos" locale="es" />);
    expect(demos(root)).toHaveLength(0);
    expect(text(root).match(/Imagen no disponible/g)).toHaveLength(2);
    expect(text(root)).toContain('Video en revisión');
  });

  it('H5: with reduce motion the detail shows the video’s still instead of dropping the block', async () => {
    mockReduced = true;
    const root = await render(<Sw15ExerciseMedia id="lunge" label="Zancada" locale="es" />);
    expect(demos(root)).toHaveLength(0);
    expect(sources(root)).toEqual([bundledExerciseMedia.zancada!.marcos.poster]);
    expect(text(root)).not.toContain('Imagen no disponible');
  });
});
