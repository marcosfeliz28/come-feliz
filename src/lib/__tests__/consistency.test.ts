/// <reference types="jest" />
/*
 * «Tu constancia»: runs of days and badges from the user's own data. They reward logging,
 * finishing the day's log and drinking water, never eating more or less.
 */
import { addDays } from '../dates';
import { computeBadges, firstRunReaching, longestRun, visibleBadges, waterGoalDays } from '../consistency';

const run = (start: string, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));
const today = '2026-10-02';

describe('runs of days', () => {
  it('finds the longest run, in any order and with repeats, across months', () => {
    expect(longestRun([])).toBe(0);
    expect(longestRun(['2026-10-01'])).toBe(1);
    expect(longestRun([...run('2026-09-28', 5), '2026-09-20', '2026-09-21', '2026-09-28'].reverse())).toBe(5);
    expect(longestRun(run('2026-02-26', 6))).toBe(6); // 26 Feb – 3 Mar
  });

  it('water days are the days that reached the goal', () => {
    const water = [
      { date: '2026-10-01', ml: 2000 },
      { date: '2026-10-02', ml: 1750 },
    ];
    expect(waterGoalDays(water, 2000)).toEqual(['2026-10-01']);
    expect(waterGoalDays(water, 0)).toEqual([]);
  });
});

describe('badges', () => {
  it('a new user: nothing earned, and the first goal of each series is shown', () => {
    const badges = computeBadges({ loggedDays: [], completeDays: [], waterDays: [], today });
    expect(badges.every((b) => !b.earned)).toBe(true);
    expect(visibleBadges(badges).map((b) => b.id)).toEqual(['streak3', 'firstComplete', 'completeWeek', 'water7']);
  });

  it('streak badges stay earned after the run breaks; the next one shows the current run', () => {
    // 8 days in September, a gap, and 2 days now (yesterday and today).
    const logged = [...run('2026-09-10', 8), ...run('2026-10-01', 2)];
    const badges = computeBadges({ loggedDays: logged, completeDays: [], waterDays: [], today });
    const by = Object.fromEntries(badges.map((b) => [b.id, b]));
    expect(by.streak3.earned).toBe(true);
    expect(by.streak7.earned).toBe(true);
    expect(by.streak14).toMatchObject({ earned: false, progress: 2, target: 14 });
    expect(visibleBadges(badges).map((b) => b.id)).toEqual(['streak3', 'streak7', 'streak14', 'firstComplete', 'completeWeek', 'water7']);
  });

  it('today still open: a run that reached yesterday counts', () => {
    const badges = computeBadges({ loggedDays: run('2026-09-29', 3), completeDays: [], waterDays: [], today });
    expect(badges.find((b) => b.id === 'streak7')).toMatchObject({ progress: 3 });
  });

  it('complete days and water days have their own badges', () => {
    const badges = computeBadges({ loggedDays: run('2026-09-20', 13), completeDays: run('2026-09-20', 7), waterDays: run('2026-09-26', 6), today });
    const by = Object.fromEntries(badges.map((b) => [b.id, b]));
    expect(by.firstComplete).toMatchObject({ earned: true, earnedOn: '2026-09-20' });
    expect(by.completeWeek).toMatchObject({ earned: true, earnedOn: '2026-09-26' });
    expect(by.water7).toMatchObject({ earned: false, earnedOn: null });
  });
});

describe('the day each badge was earned (redesign, HAB02: a criterion and a date that can be checked)', () => {
  it('is the day the run first reached its length', () => {
    expect(firstRunReaching([], 3)).toBeNull();
    expect(firstRunReaching(run('2026-09-10', 8), 3)).toBe('2026-09-12');
    expect(firstRunReaching(['2026-09-10', '2026-09-12', '2026-09-13'], 2)).toBe('2026-09-13');
    // Across a month change, in any order.
    expect(firstRunReaching(run('2026-02-26', 6).reverse(), 6)).toBe('2026-03-03');
  });

  it('streak badges keep the day of their first run, even after it broke', () => {
    const logged = [...run('2026-09-10', 8), ...run('2026-10-01', 2)];
    const by = Object.fromEntries(computeBadges({ loggedDays: logged, completeDays: [], waterDays: [], today }).map((b) => [b.id, b]));
    expect(by.streak3.earnedOn).toBe('2026-09-12');
    expect(by.streak7.earnedOn).toBe('2026-09-16');
    expect(by.streak14.earnedOn).toBeNull();
  });
});
