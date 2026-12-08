/// <reference types="jest" />
/* L3-43 (CL-065): the gentle backup note after 30 days, with its boundaries. */
import { backupReminder, BACKUP_REMINDER_DAYS } from '../newPhone';

const today = '2026-12-08';

describe('L3-43: backup reminder', () => {
  it('30 days', () => expect(BACKUP_REMINDER_DAYS).toBe(30));

  it('a backup 29 days old: nothing; 30 days or more: the note with its date', () => {
    expect(backupReminder({ lastBackup: '2026-11-09', firstLoggedDay: '2026-01-01', today, off: null })).toEqual({ kind: 'none' });
    expect(backupReminder({ lastBackup: '2026-11-08', firstLoggedDay: '2026-01-01', today, off: null })).toEqual({ kind: 'old', date: '2026-11-08', days: 30 });
    expect(backupReminder({ lastBackup: '2026-06-01', firstLoggedDay: null, today, off: undefined })).toMatchObject({ kind: 'old', days: 190 });
  });

  it('never backed up: only after 30 days of use, never for a new person', () => {
    expect(backupReminder({ lastBackup: null, firstLoggedDay: null, today, off: null })).toEqual({ kind: 'none' });
    expect(backupReminder({ lastBackup: null, firstLoggedDay: '2026-11-09', today, off: null })).toEqual({ kind: 'none' });
    expect(backupReminder({ lastBackup: null, firstLoggedDay: '2026-11-08', today, off: null })).toEqual({ kind: 'never', days: 30 });
  });

  it('turned off, or with values that are not days, shows nothing', () => {
    expect(backupReminder({ lastBackup: '2026-01-01', firstLoggedDay: '2026-01-01', today, off: true })).toEqual({ kind: 'none' });
    expect(backupReminder({ lastBackup: 'ayer', firstLoggedDay: 'x', today, off: null })).toEqual({ kind: 'none' });
    expect(backupReminder({ lastBackup: 123, firstLoggedDay: null, today, off: null })).toEqual({ kind: 'none' });
  });
});
