import { TIP_EPOCH, interleaveTips, tipOfDay, sanitizeLiveMessage, type LiveMessage } from '../coachTips';

describe('coachTips', () => {
  it('exports TIP_EPOCH', () => {
    expect(TIP_EPOCH).toBe('2026-01-01');
  });

  describe('interleaveTips', () => {
    it('interleaves tips by topic', () => {
      const tips = [
        { id: 'p1', topic: 'protein', text: 'Protein 1' },
        { id: 'p2', topic: 'protein', text: 'Protein 2' },
        { id: 'v1', topic: 'vegetables', text: 'Veg 1' },
        { id: 'w1', topic: 'water', text: 'Water 1' },
      ];
      const result = interleaveTips(tips);
      // Should alternate: protein, vegetables, water, protein...
      expect(result[0].topic).toBe('protein');
      expect(result[1].topic).toBe('vegetables');
      expect(result[2].topic).toBe('water');
      expect(result[3].topic).toBe('protein');
      expect(result).toHaveLength(4);
    });

    it('handles single topic', () => {
      const tips = [
        { id: 'p1', topic: 'protein', text: 'Protein 1' },
        { id: 'p2', topic: 'protein', text: 'Protein 2' },
      ];
      const result = interleaveTips(tips);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('p1');
      expect(result[1].id).toBe('p2');
    });

    it('handles empty array', () => {
      const result = interleaveTips([]);
      expect(result).toEqual([]);
    });
  });

  describe('tipOfDay', () => {
    it('returns tip for epoch day', () => {
      const tips = [{ id: '1', topic: 'protein', text: 'Tip 1' }];
      const result = tipOfDay('2026-01-01', tips);
      expect(result.id).toBe('1');
    });

    it('cycles through tips', () => {
      const tips = [
        { id: '1', topic: 'protein', text: 'Tip 1' },
        { id: '2', topic: 'protein', text: 'Tip 2' },
      ];
      const day1 = tipOfDay('2026-01-01', tips);
      const day2 = tipOfDay('2026-01-02', tips);
      expect(day1.id).toBe('1');
      expect(day2.id).toBe('2');
      // Day 3 should cycle back to 1
      const day3 = tipOfDay('2026-01-03', tips);
      expect(day3.id).toBe('1');
    });

    it('handles dates before epoch', () => {
      const tips = [{ id: '1', topic: 'protein', text: 'Tip 1' }];
      const result = tipOfDay('2025-12-31', tips);
      expect(result.id).toBe('1');
    });
  });

  describe('sanitizeLiveMessage', () => {
    it('returns null for null/undefined', () => {
      expect(sanitizeLiveMessage(null)).toBeNull();
      expect(sanitizeLiveMessage(undefined)).toBeNull();
    });

    it('returns null for non-object', () => {
      expect(sanitizeLiveMessage('string')).toBeNull();
      expect(sanitizeLiveMessage(123)).toBeNull();
    });

    it('returns null for empty id', () => {
      const msg = { id: '', text: 'Hello', createdAt: '2026-01-01T10:00:00Z', audience: 'all' };
      expect(sanitizeLiveMessage(msg)).toBeNull();
    });

    it('returns null for too long id', () => {
      const msg = { id: 'a'.repeat(65), text: 'Hello', createdAt: '2026-01-01T10:00:00Z', audience: 'all' };
      expect(sanitizeLiveMessage(msg)).toBeNull();
    });

    it('returns null for empty text', () => {
      const msg = { id: '1', text: '', createdAt: '2026-01-01T10:00:00Z', audience: 'all' };
      expect(sanitizeLiveMessage(msg)).toBeNull();
    });

    it('returns null for too long text', () => {
      const msg = { id: '1', text: 'a'.repeat(601), createdAt: '2026-01-01T10:00:00Z', audience: 'all' };
      expect(sanitizeLiveMessage(msg)).toBeNull();
    });

    it('returns null for invalid createdAt', () => {
      const msg = { id: '1', text: 'Hello', createdAt: 'invalid', audience: 'all' };
      expect(sanitizeLiveMessage(msg)).toBeNull();
    });

    it('returns sanitized message for valid input', () => {
      const msg = { id: '1', text: '  Hello World  ', createdAt: '2026-01-01T10:00:00Z', audience: 'all' };
      const result = sanitizeLiveMessage(msg);
      expect(result).not.toBeNull();
      expect(result!.id).toBe('1');
      expect(result!.text).toBe('Hello World');
      expect(result!.createdAt).toBe('2026-01-01T10:00:00Z');
      expect(result!.audience).toBe('all');
    });

    it('normalizes audience to all for non-coach', () => {
      const msg = { id: '1', text: 'Hello', createdAt: '2026-01-01T10:00:00Z', audience: 'other' };
      const result = sanitizeLiveMessage(msg);
      expect(result!.audience).toBe('all');
    });

    it('preserves coach audience', () => {
      const msg = { id: '1', text: 'Hello', createdAt: '2026-01-01T10:00:00Z', audience: 'coach' };
      const result = sanitizeLiveMessage(msg);
      expect(result!.audience).toBe('coach');
    });
  });
});