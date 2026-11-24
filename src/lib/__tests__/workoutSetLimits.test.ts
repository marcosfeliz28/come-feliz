import { BACKUP_TABLE_SCHEMAS, MAX_SETS_PER_DAY } from '../validate';

const row = (setNo: number) => ({
  id: 1,
  date: '2026-11-24',
  exercise: 'squat',
  set_no: setNo,
  kg: 20,
  reps: 10,
  seconds: null,
  source: 'free',
  created_at: 0,
});

describe('workout set numbers', () => {
  it('allows up to 1000 sets of one exercise in a day', () => {
    expect(MAX_SETS_PER_DAY).toBe(1000);
    expect(BACKUP_TABLE_SCHEMAS.workout_sets.safeParse(row(1000)).success).toBe(true);
  });

  it('refuses a set number past 1000 and one below 1', () => {
    expect(BACKUP_TABLE_SCHEMAS.workout_sets.safeParse(row(1001)).success).toBe(false);
    expect(BACKUP_TABLE_SCHEMAS.workout_sets.safeParse(row(0)).success).toBe(false);
  });
});
