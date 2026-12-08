/// <reference types="jest" />
import { EXAMPLE_TIPS } from '../guideTips';
import { guideDay } from '../guideExample';
import { retoMealFor, retoTipPlan, retoToday } from '../retoTipSource';

/*
 * The phone side of the daily tips (src/lib/retoTipSource.ts): the same challenge the challenge screen shows (bought, else
 * the example), only while it runs; Secado or Aumento tips in the app's language; nothing once it ends or is removed.
 */
const mockRepo = { getBoughtGuide: jest.fn(), getExampleService: jest.fn(), lastServerTime: jest.fn() };
const mockAccount = { value: null as { appUserId: string } | null };
const mockLoadStored = jest.fn(async () => undefined);
jest.mock('../../config', () => ({ FEATURES: { plansPreview: true, plansStore: true } }));
jest.mock('../../db/planRepo', () => ({
  getBoughtGuide: (...a: unknown[]) => mockRepo.getBoughtGuide(...a),
  getExampleService: () => mockRepo.getExampleService(),
  lastServerTime: () => mockRepo.lastServerTime(),
}));
jest.mock('../accountState', () => ({ getLinkedAccount: async () => mockAccount.value }));
jest.mock('../guideTemplateRuntime', () => ({ loadStoredTemplate: () => mockLoadStored() }));


const NOW = new Date(2026, 11, 8, 7, 0);
const service = (over: Record<string, unknown> = {}) => ({
  id: 's1', product: 'guide_cut', state: 'active', template: null, startDate: '2026-12-06', example: true, createdAt: 0, updatedAt: 0,
  endDate: null, epoch: 0, validUntil: null, serverTime: null, round: 0, pausedAt: null, ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockAccount.value = null;
  mockRepo.getBoughtGuide.mockResolvedValue(null);
  mockRepo.getExampleService.mockResolvedValue(service());
  mockRepo.lastServerTime.mockResolvedValue(null);
});

describe('retoTipPlan', () => {
  it('the running example: the next 7 days with Secado tips, after loading the published challenge', async () => {
    const plan = await retoTipPlan(NOW, undefined, 'es');
    expect(mockLoadStored).toHaveBeenCalled();
    expect(plan.map((n) => n.day)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(plan[0]!.body).toBe(EXAMPLE_TIPS.cut[2]!.es);
  });

  it('Aumento tips for Aumento, in English when the app is in English', async () => {
    mockRepo.getExampleService.mockResolvedValue(service({ product: 'guide_bulk' }));
    expect((await retoTipPlan(NOW, undefined, 'en'))[0]!.body).toBe(EXAMPLE_TIPS.bulk[2]!.en);
  });

  it('nothing when not started, over, removed or not a challenge', async () => {
    mockRepo.getExampleService.mockResolvedValue(service({ state: 'assigned', startDate: null }));
    expect(await retoTipPlan(NOW, undefined, 'es')).toEqual([]);
    mockRepo.getExampleService.mockResolvedValue(service({ startDate: '2026-11-01' })); // day 38
    expect(await retoTipPlan(NOW, undefined, 'es')).toEqual([]);
    mockRepo.getExampleService.mockResolvedValue(null); // removed
    expect(await retoTipPlan(NOW, undefined, 'es')).toEqual([]);
    mockRepo.getExampleService.mockResolvedValue(service({ product: 'plan_4w' }));
    expect(await retoTipPlan(NOW, undefined, 'es')).toEqual([]);
  });

  it('a bought challenge wins over the example, only while active and within its signed «valid until»', async () => {
    mockAccount.value = { appUserId: 'acc' };
    const valid = Date.now() + 30 * 86_400_000;
    mockRepo.getBoughtGuide.mockResolvedValue(service({ id: 'b1', example: false, product: 'guide_bulk', startDate: '2026-12-08', validUntil: valid }));
    const plan = await retoTipPlan(NOW, undefined, 'es');
    expect(mockRepo.getBoughtGuide).toHaveBeenCalledWith('acc');
    expect(plan[0]).toMatchObject({ day: 1, body: EXAMPLE_TIPS.bulk[0]!.es });
    mockRepo.getBoughtGuide.mockResolvedValue(service({ example: false, validUntil: Date.now() - 60_000 }));
    expect(await retoTipPlan(NOW, undefined, 'es')).toEqual([]);
    mockRepo.getBoughtGuide.mockResolvedValue(service({ example: false, state: 'paused', validUntil: valid }));
    expect(await retoTipPlan(NOW, undefined, 'es')).toEqual([]);
  });
});

describe('retoToday and retoMealFor (L2-23, the card on Hoy)', () => {
  it('the running challenge\'s day today, with that day\'s content, after loading the published challenge', async () => {
    const today = await retoToday(NOW);
    expect(mockLoadStored).toHaveBeenCalled();
    expect(today).toMatchObject({ day: 3, goal: 'cut' });
    expect(today!.content).toEqual(guideDay('cut', 3));
  });

  it('none when not started, before day 1 or after day 28', async () => {
    mockRepo.getExampleService.mockResolvedValue(service({ state: 'assigned', startDate: null }));
    expect(await retoToday(NOW)).toBeNull();
    mockRepo.getExampleService.mockResolvedValue(service({ startDate: '2026-12-09' }));
    expect(await retoToday(NOW)).toBeNull();
    mockRepo.getExampleService.mockResolvedValue(service({ startDate: '2026-11-01' }));
    expect(await retoToday(NOW)).toBeNull();
  });

  it('the meal of this time of day, else the next one of the day, else the first', () => {
    const content = guideDay('cut', 3);
    const meals = content.meals.map((m) => m.meal);
    expect(retoMealFor(content, meals[0]!)!.meal).toBe(meals[0]);
    const only = { ...content, meals: content.meals.filter((m) => m.meal === 'dinner') };
    expect(retoMealFor(only, 'breakfast')!.meal).toBe('dinner');
    const morning = { ...content, meals: content.meals.filter((m) => m.meal === 'breakfast') };
    expect(retoMealFor(morning, 'dinner')!.meal).toBe('breakfast');
    expect(retoMealFor({ ...content, meals: [] }, 'lunch')).toBeNull();
  });
});
