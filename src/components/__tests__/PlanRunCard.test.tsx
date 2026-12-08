import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import type { PlanRunView } from '../../lib/planRun';
import { PlanRunCard } from '../PlanRunCard';
import { PlanProgress } from '../seguimientoEditorial';
import { useApp } from '../../store/app';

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
    const r = render({ kind: 'running', week: 2, weeks: 8, day: 9, days: 56, endDate: '2027-01-31', daysLeft: 47, nearEnd: false, canPause: true, adjustment: null }, { onPause });
    const out = texts(r).join(' | ');
    expect(out).toContain('Semana 2 de 8');
    expect(out).toContain('Termina el');
    press(r, 'Pausar mi plan');
    expect(onPause).toHaveBeenCalled();
    const used = render({ kind: 'running', week: 3, weeks: 8, day: 20, days: 56, endDate: '2027-01-31', daysLeft: 40, nearEnd: false, canPause: false, adjustment: null });
    expect(texts(used)).toContain('Ya usaste tu pausa.');
    expect(texts(used).join(' ')).not.toContain('Pausar mi plan');
  });

  it('near the end it says so, with the coach', () => {
    const r = render({ kind: 'running', week: 8, weeks: 8, day: 52, days: 56, endDate: '2027-01-31', daysLeft: 4, nearEnd: true, canPause: false, adjustment: null });
    expect(texts(r).join(' ')).toMatch(/Tu plan termina en 4 días, el domingo, 31 de enero\. Escríbele a Marcos Feliz por el chat/);
  });

  it('paused: when it resumes by itself, and «Reanudar»', () => {
    const onResume = jest.fn();
    const r = render({ kind: 'paused', week: 2, weeks: 4, pausedOn: '2026-12-15', resumesBy: '2026-12-28', adjustment: null }, { onResume });
    expect(texts(r).join(' ')).toContain('Ibas por la semana 2 de 4.');
    expect(texts(r).join(' ')).toMatch(/Se reanuda solo el .*28/);
    press(r, 'Reanudar mi plan');
    expect(onResume).toHaveBeenCalled();
  });

  it('L3-05: the next adjustment, today\'s, or only its day while paused', () => {
    const next = render({ kind: 'running', week: 2, weeks: 8, day: 9, days: 56, endDate: '2027-01-31', daysLeft: 47, nearEnd: false, canPause: true, adjustment: { day: 28, date: '2027-01-03' } });
    expect(texts(next).join(' ')).toMatch(/Próximo ajuste de tu plan con tu coach: día 28, el domingo, 3 de enero\./);
    const today = render({ kind: 'running', week: 4, weeks: 8, day: 28, days: 56, endDate: '2027-01-31', daysLeft: 28, nearEnd: false, canPause: true, adjustment: { day: 28, date: '2027-01-03' } });
    expect(texts(today)).toContain('Hoy, día 28, toca el ajuste de tu plan.');
    const paused = render({ kind: 'paused', week: 2, weeks: 8, pausedOn: '2026-12-15', resumesBy: '2026-12-28', adjustment: { day: 28, date: null } });
    expect(texts(paused)).toContain('Próximo ajuste de tu plan: día 28. La fecha se corre con la pausa.');
    const none = render({ kind: 'running', week: 2, weeks: 4, day: 9, days: 28, endDate: '2027-01-03', daysLeft: 19, nearEnd: false, canPause: true, adjustment: null });
    expect(texts(none).join(' ')).not.toContain('ajuste');
  });

  it('finished, in English too', () => {
    i18n.changeLanguage('en');
    const r = render({ kind: 'finished', endDate: '2026-11-28' });
    expect(texts(r)).toContain('Plan finished');
    i18n.changeLanguage('es');
  });

  it('finished: history and routines stay; ads come back only if nothing else removes them (L2-19)', () => {
    useApp.setState({ purchasedTier: 'free', coachUntil: null, toolEntitlements: [], accessServices: [], clock: Date.parse('2026-12-08T12:00:00Z') } as never);
    const r = render({ kind: 'finished', endDate: '2026-11-28' });
    expect(texts(r)).toEqual(expect.arrayContaining([i18n.t('myPlan.run.afterEnd'), i18n.t('myPlan.run.afterEndAds')]));
    expect(i18n.t('myPlan.run.afterEnd')).toContain('Tu historial y tus rutinas se quedan');
    // No chat days in the new lines (DM-02 is still open).
    expect(`${i18n.t('myPlan.run.afterEnd')} ${i18n.t('myPlan.run.afterEndAds')}`).not.toMatch(/\d|chat/);
    // Macros Avanzada bought apart keeps the ads off: no «vuelven los anuncios».
    useApp.setState({ toolEntitlements: ['macros_avanzada'] } as never);
    const own = render({ kind: 'finished', endDate: '2026-11-28' });
    expect(texts(own)).toContain(i18n.t('myPlan.run.afterEnd'));
    expect(texts(own)).not.toContain(i18n.t('myPlan.run.afterEndAds'));
    act(() => {
      r.unmount();
      own.unmount();
    });
    useApp.setState({ toolEntitlements: [] } as never);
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
