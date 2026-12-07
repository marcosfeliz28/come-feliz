/// <reference types="jest" />
import { askPlanPush, offerPlanPush, type PlanPushDeps } from '../planPush';

const deps = (over: Partial<PlanPushDeps> = {}): PlanPushDeps & { marked: number } => {
  const d = {
    marked: 0,
    register: jest.fn(async () => 'on' as const),
    isOn: async () => false,
    markOn: async () => {
      d.marked++;
    },
    ...over,
  };
  return d;
};

describe('askPlanPush: the «plan listo» notice (point 57)', () => {
  it('asks and registers, and saves the chat switch as on so token and switch agree', async () => {
    const d = deps();
    await expect(askPlanPush('es', d)).resolves.toBe('on');
    expect(d.register).toHaveBeenCalledWith('es');
    expect(d.marked).toBe(1);
  });

  it('does not ask again when the notices are already on', async () => {
    const d = deps({ isOn: async () => true });
    await expect(askPlanPush('es', d)).resolves.toBe('already');
    expect(d.register).not.toHaveBeenCalled();
  });

  it('a «no» or a failure changes nothing and never throws', async () => {
    const denied = deps({ register: jest.fn(async () => 'denied' as const) });
    await expect(askPlanPush('en', denied)).resolves.toBe('denied');
    expect(denied.marked).toBe(0);
    const broken = deps({ register: jest.fn(async () => { throw new Error('x'); }) });
    await expect(askPlanPush('es', broken)).resolves.toBe('failed');
    expect(broken.marked).toBe(0);
  });
});

describe('offerPlanPush: explained first, then the system question', () => {
  const texts = { title: 't', text: 'x', yes: 'Sí', no: 'No' };
  it('«yes» asks the system; «not now» asks nothing; already on asks nothing', async () => {
    const yes = { ...deps(), confirm: jest.fn(async () => true) };
    await expect(offerPlanPush(texts, 'es', yes)).resolves.toBe('on');
    expect(yes.confirm).toHaveBeenCalledWith(texts);
    expect(yes.register).toHaveBeenCalled();
    const no = { ...deps(), confirm: jest.fn(async () => false) };
    await expect(offerPlanPush(texts, 'es', no)).resolves.toBe('declined');
    expect(no.register).not.toHaveBeenCalled();
    const on = { ...deps({ isOn: async () => true }), confirm: jest.fn(async () => true) };
    await expect(offerPlanPush(texts, 'es', on)).resolves.toBe('already');
    expect(on.confirm).not.toHaveBeenCalled();
  });

  it('a system «no» is reported so the screen can say how to turn it on later', async () => {
    const denied = { ...deps({ register: jest.fn(async () => 'denied' as const) }), confirm: async () => true };
    await expect(offerPlanPush(texts, 'es', denied)).resolves.toBe('denied');
    expect(denied.marked).toBe(0);
  });
});
