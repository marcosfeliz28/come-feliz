import { act, create } from 'react-test-renderer';

import { ownExercises } from '../../lib/ownExercises';
import { ExerciseThumb } from '../ExerciseThumb';
import { ScreenImage } from '../ScreenImage';

// QA 18-dic (ZTE, 74bbab47): the Map's 48 px thumbnails cropped heads or feet; the big picture was whole.
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('fs') as { readFileSync(p: string, e: string): string };
const { join } = require('path') as { join(...p: string[]): string };
declare const __dirname: string;
/* eslint-enable @typescript-eslint/no-require-imports */
const id = ownExercises()[0]!.id;
const image = async (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  await act(async () => { r = create(el); });
  const props = r.root.findByType(ScreenImage).props;
  act(() => r.unmount());
  return props;
};

test('default stays «cover» (other screens unchanged)', async () => {
  const props = await image(<ExerciseThumb id={id} size={40} />);
  expect(props.resizeMode).toBe('cover');
  expect(props.style).not.toHaveProperty('backgroundColor');
});

test('«contain» shows the whole picture on the given background, still hidden from screen readers', async () => {
  const props = await image(<ExerciseThumb id={id} size={48} fit="contain" background="#EAE5DE" />);
  expect(props).toMatchObject({ resizeMode: 'contain', accessible: false, importantForAccessibility: 'no-hide-descendants' });
  expect(props.style).toMatchObject({ width: 48, height: 48, backgroundColor: '#EAE5DE' });
});

test('only the Map asks for «contain»; the other screens keep the default', () => {
  const root = join(__dirname, '..', '..');
  const map = readFileSync(join(root, 'app', 'workout-map.tsx'), 'utf8');
  expect(map).toMatch(/<ExerciseThumb[^>]*fit="contain"/);
  // Marcos 19-dic: grey fill close to the photos' background in both themes, not the theme's tile colour.
  expect(map).toMatch(/<ExerciseThumb[^>]*background=\{THUMB_FILL\}/);
  for (const f of ['components/Plan21Preview.tsx', 'app/routine-edit.tsx', 'app/routines.tsx', 'app/my-plan.tsx', 'app/routine-run.tsx']) {
    expect(readFileSync(join(root, f), 'utf8')).not.toMatch(/<ExerciseThumb[^>]*fit=/);
  }
});

// Review 20-dic: a Map row without a picture lost the 48 px of its thumbnail and its text moved left.
test('reserve keeps the space of a row without a picture; without it nothing is drawn', async () => {
  const noPhoto = 'qa-sin-foto';
  let r!: ReturnType<typeof create>;
  await act(async () => { r = create(<ExerciseThumb id={noPhoto} size={48} reserve />); });
  expect(r.toJSON()).toMatchObject({ type: 'View', props: { style: { width: 48, height: 48 }, importantForAccessibility: 'no-hide-descendants' } });
  act(() => r.unmount());
  await act(async () => { r = create(<ExerciseThumb id={noPhoto} size={48} />); });
  expect(r.toJSON()).toBeNull();
  act(() => r.unmount());
});

test('the Map asks for the reserved space', () => {
  const map = readFileSync(join(__dirname, '..', '..', 'app', 'workout-map.tsx'), 'utf8');
  expect(map).toMatch(/<ExerciseThumb[^>]*\breserve\b/);
});
