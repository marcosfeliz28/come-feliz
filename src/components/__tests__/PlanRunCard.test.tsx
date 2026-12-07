import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import type { PlanRunView } from '../../lib/planRun';
import { PlanRunCard } from '../PlanRunCard';
import { PlanProgress } from '../seguimientoEditorial';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const texts = (r: ReactTestRenderer) => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));

function render(view: PlanRunView, handlers: Partial<Record<'onStart' | 'onPause' | 'onResume' | 'onPickTomorrow', jest.Mock>> = {}, tomorrow = false) {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(
      <PlanRunCard
        view={view}
        tomorrow={tomorrow}
        busy={false}
        error={false}
        onPickTomorrow={handlers.onPickTomorrow ?? jest.fn()}
        onStart={handlers.onStart ?? jest.fn()}
        onPause={handlers.onPause ?? jest.fn()}
        onResume={handlers.onResume ?? jest.fn()}
      />,
    );
  });
  return r;
}

const press = (r: ReactTestRenderer, label: string) => {
  const target = r.root.findAll((n) => typeof n.props.onPress === 'function' && JSON.stringify(texts({ root: n } as unknown as ReactTestRenderer)).includes(label))[0];
  if (!target) throw new Error(`no button «${label}»`);
  act(() => target.props.onPress());
};

beforeAll(() => i18n.changeLanguage('es'));
afterAll(() => i18n.changeLanguage('es'));

describe('PlanRunCard (point 47)', () => {
  it('a delivered plan offers day 1 today or tomorrow and starts it', () => {
    const onStart = jest.fn();
    const onPickTomorrow = jest.fn();
    const r = render({ kind: 'start' }, { onStart, onPickTomorrow });
    expect(texts(r)).toEqual(expect.arrayContaining(['Empieza tu plan', 'Día 1 hoy', 'Día 1 mañana', 'Empezar mi plan']));
    press(r, 'Día 1 mañana');
    expect(onPickTomorrow).toHaveBeenCalledWith(true);
    press(r, 'Empezar mi plan');
    expect(onStart).toHaveBeenCalled();
  });

  it('while it runs: the week, the end, and the one pause', () => {
    const onPause = jest.fn();
    const r = render({ kind: 'running', week: 2, weeks: 8, day: 9, days: 56, endDate: '2027-01-31', daysLeft: 47, nearEnd: false, canPause: true }, { onPause });
    const out = texts(r).join(' | ');
    expect(out).toContain('Semana 2 de 8');
    expect(out).toContain('Termina el');
    press(r, 'Pausar mi plan');
    expect(onPause).toHaveBeenCalled();
    const used = render({ kind: 'running', week: 3, weeks: 8, day: 20, days: 56, endDate: '2027-01-31', daysLeft: 40, nearEnd: false, canPause: false });
    expect(texts(used)).toContain('Ya usaste tu pausa.');
    expect(texts(used).join(' ')).not.toContain('Pausar mi plan');
  });

  it('near the end it says so, with the coach', () => {
    const r = render({ kind: 'running', week: 8, weeks: 8, day: 52, days: 56, endDate: '2027-01-31', daysLeft: 4, nearEnd: true, canPause: false });
    expect(texts(r).join(' ')).toMatch(/Tu plan termina en 4 días, el domingo, 31 de enero\. Escríbele a Marcos Feliz por el chat/);
  });

  it('paused: when it resumes by itself, and «Reanudar»', () => {
    const onResume = jest.fn();
    const r = render({ kind: 'paused', week: 2, weeks: 4, pausedOn: '2026-12-15', resumesBy: '2026-12-29' }, { onResume });
    expect(texts(r).join(' ')).toContain('Ibas por la semana 2 de 4.');
    expect(texts(r).join(' ')).toMatch(/Se reanuda solo el .*29/);
    press(r, 'Reanudar mi plan');
    expect(onResume).toHaveBeenCalled();
  });

  it('finished, in English too', () => {
    i18n.changeLanguage('en');
    const r = render({ kind: 'finished', endDate: '2026-11-28' });
    expect(texts(r)).toContain('Plan finished');
    i18n.changeLanguage('es');
  });
});

describe('Seguimiento: the delivery date and the finished plan (points 55 and 47)', () => {
  it('shows «Llega a más tardar…» while in review, and «Ver mi plan» once finished', () => {
    const onOpenPlan = jest.fn();
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<PlanProgress view="inReview" dueText="Llega a más tardar el miércoles, 9 de diciembre." onFillForm={jest.fn()} onOpenPlan={onOpenPlan} />);
    });
    expect(texts(r)).toContain('Llega a más tardar el miércoles, 9 de diciembre.');
    act(() => {
      r.update(<PlanProgress view="finished" onFillForm={jest.fn()} onOpenPlan={onOpenPlan} />);
    });
    expect(texts(r)).toEqual(expect.arrayContaining(['Plan terminado']));
  });
});
