/**
 * Navegación REAL de expo-router (renderRouter): pila nativa del mismo tipo que src/app/_layout.tsx, con la pantalla real
 * src/app/supplement.tsx. Cada paso comprueba la pila visible, no llamadas a un router simulado.
 */
import { Stack, Tabs, router } from 'expo-router';
import { Text } from 'react-native';

import i18n from '../../i18n';
import SupplementScreen from '../../app/supplement';
import { allSupplements, supplementById } from '../../lib/supplementCatalog';
import { relatedSupplements, supplementName } from '../../lib/supplements';

jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } }, reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }),
}));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

// `expo-router/testing-library` needs @testing-library/react-native, which is NOT a project dependency (adding it breaks `npm ci`:
// ERESOLVE with the current lockfile). Without it these real-navigation tests skip; with it installed (e.g. `npm i --no-save
// @testing-library/react-native@13`) they run. Claude/Dot ran them that way on 15-dic (5/5).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let rt: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  rt = require('expo-router/testing-library');
} catch {
  rt = null;
}
const { act, fireEvent, renderRouter } = rt ?? ({} as Record<string, never>);
// `screen` is reassigned by the library on every render: read it live, never destructure it.
const getScreen = () => rt.screen;
const nav = rt ? test : test.skip;

beforeAll(() => i18n.changeLanguage('es'));

const routes = {
  _layout: () => (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="supplements" />
      <Stack.Screen name="supplement" />
    </Stack>
  ),
  '(tabs)/_layout': () => <Tabs screenOptions={{ headerShown: false }} />,
  '(tabs)/index': () => <Text>COACH</Text>,
  supplements: () => <Text>LISTA</Text>,
  supplement: SupplementScreen,
  other: () => <Text>OTRA</Text>,
};

type R = { name: string; params?: { id?: string }; state?: { routes: R[] } };
let getState: () => { routes: R[] } | undefined = () => undefined;
/** Pila raíz visible: «(tabs)», «supplements», «supplement:creatine»… */
function stack(): string[] {
  let routes = getState()?.routes ?? [];
  if (routes.length === 1 && routes[0].name === '__root') routes = routes[0].state?.routes ?? [];
  return routes.map((r) => (r.name === 'supplement' ? `supplement:${r.params?.id}` : r.name));
}

function mount(initialUrl = '/') {
  const r = renderRouter(routes, { initialUrl });
  getState = () => r.getRouterState() as { routes: R[] } | undefined;
  return r;
}
const press = (label: string) => act(() => fireEvent.press(getScreen().getByLabelText(label)));
const explore = () => press(i18n.t('supplements.ed.exploreMore'));
const related = (name: string) => press(i18n.t('supplements.ed.openEntry', { name }));
const push = (href: Parameters<typeof router.push>[0]) => act(() => router.push(href));
const back = () => act(() => router.back());

nav('A: Coach > lista > Creatina > Explorar: una sola lista; un Atrás llega a Coach', () => {
  mount();
  push('/supplements');
  push({ pathname: '/supplement', params: { id: 'creatine' } });
  expect(stack()).toEqual(['(tabs)', 'supplements', 'supplement:creatine']);
  explore();
  expect(stack()).toEqual(['(tabs)', 'supplements']);
  back();
  expect(stack()).toEqual(['(tabs)']);
  expect(getScreen().getByText('COACH')).toBeTruthy();
});

nav('A2: Coach > lista > Creatina > Relacionados > otra ficha > Explorar: una sola lista; un Atrás llega a Coach', () => {
  mount();
  push('/supplements');
  push({ pathname: '/supplement', params: { id: 'creatine' } });
  const rel = relatedSupplements(allSupplements(), supplementById('creatine')!, 'es')[0];
  related(supplementName(rel, 'es'));
  expect(stack()).toEqual(['(tabs)', 'supplements', 'supplement:creatine', `supplement:${rel.id}`]);
  explore();
  expect(stack()).toEqual(['(tabs)', 'supplements']);
  back();
  expect(stack()).toEqual(['(tabs)']);
});

nav('B: enlace profundo a la ficha (sin lista): Explorar reemplaza la ficha por la lista', () => {
  mount('/supplement?id=creatine');
  expect(stack()).toEqual(['supplement:creatine']);
  explore();
  expect(stack()).toEqual(['supplements']);
  expect(getScreen().getByText('LISTA')).toBeTruthy();
});

nav('B2: ficha abierta desde otra pantalla (sin lista): Explorar reemplaza la ficha; Atrás vuelve a esa pantalla', () => {
  mount('/other');
  push({ pathname: '/supplement', params: { id: 'creatine' } });
  expect(stack()).toEqual(['other', 'supplement:creatine']);
  explore();
  expect(stack()).toEqual(['other', 'supplements']);
  back();
  expect(stack()).toEqual(['other']);
});

nav('enlace directo > Relacionados > Explorar: sin lista debajo, retira las fichas y deja la lista; Atrás sale a lo de debajo sin reaparecer ninguna ficha', () => {
  mount('/other');
  push({ pathname: '/supplement', params: { id: 'creatine' } });
  const rel = relatedSupplements(allSupplements(), supplementById('creatine')!, 'es')[0];
  related(supplementName(rel, 'es'));
  expect(stack()).toEqual(['other', 'supplement:creatine', `supplement:${rel.id}`]);
  explore();
  expect(stack()).toEqual(['other', 'supplements']);
  back();
  expect(stack()).toEqual(['other']);
});
