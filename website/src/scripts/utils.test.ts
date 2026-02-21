import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { formatRelativeTime } from './utils.ts';
import { mock } from 'node:test';

describe('formatRelativeTime', () => {
  // Use a fixed date: 2024-01-01T12:00:00Z
  const NOW_ISO = '2024-01-01T12:00:00Z';
  const NOW_TIMESTAMP = new Date(NOW_ISO).getTime();

  before(() => {
    mock.timers.enable({ apis: ['Date'], now: NOW_TIMESTAMP });
  });

  after(() => {
    mock.timers.reset();
  });

  describe('Invalid Inputs', () => {
    it('should return "Unknown" for null', () => {
      assert.strictEqual(formatRelativeTime(null), 'Unknown');
    });

    it('should return "Unknown" for undefined', () => {
      assert.strictEqual(formatRelativeTime(undefined), 'Unknown');
    });

    it('should return "Unknown" for empty string', () => {
      assert.strictEqual(formatRelativeTime(''), 'Unknown');
    });

    it('should return "Unknown" for invalid date string', () => {
      assert.strictEqual(formatRelativeTime('invalid-date'), 'Unknown');
    });
  });

  describe('Valid Inputs', () => {
    const subtract = (ms: number) => new Date(NOW_TIMESTAMP - ms).toISOString();

    it('should return "just now" for current time', () => {
      assert.strictEqual(formatRelativeTime(NOW_ISO), 'just now');
    });

    it('should return "just now" for 30 seconds ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(30 * 1000)), 'just now');
    });

    it('should return "1 minute ago" for 60 seconds ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(60 * 1000)), '1 minute ago');
    });

    it('should return "2 minutes ago" for 2 minutes ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(2 * 60 * 1000)), '2 minutes ago');
    });

    it('should return "59 minutes ago" for 59 minutes ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(59 * 60 * 1000)), '59 minutes ago');
    });

    it('should return "1 hour ago" for 60 minutes ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(60 * 60 * 1000)), '1 hour ago');
    });

    it('should return "2 hours ago" for 2 hours ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(2 * 60 * 60 * 1000)), '2 hours ago');
    });

    it('should return "23 hours ago" for 23 hours ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(23 * 60 * 60 * 1000)), '23 hours ago');
    });

    it('should return "yesterday" for 24 hours ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(24 * 60 * 60 * 1000)), 'yesterday');
    });

    it('should return "2 days ago" for 48 hours ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(48 * 60 * 60 * 1000)), '2 days ago');
    });

    it('should return "6 days ago" for 6 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(6 * 24 * 60 * 60 * 1000)), '6 days ago');
    });

    it('should return "1 week ago" for 7 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(7 * 24 * 60 * 60 * 1000)), '1 week ago');
    });

    it('should return "2 weeks ago" for 14 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(14 * 24 * 60 * 60 * 1000)), '2 weeks ago');
    });

    it('should return "3 weeks ago" for 21 days ago', () => {
        assert.strictEqual(formatRelativeTime(subtract(21 * 24 * 60 * 60 * 1000)), '3 weeks ago');
    });

    it('should return "1 month ago" for 30 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(30 * 24 * 60 * 60 * 1000)), '1 month ago');
    });

    it('should return "2 months ago" for 60 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(60 * 24 * 60 * 60 * 1000)), '2 months ago');
    });

    it('should return "1 year ago" for 365 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(365 * 24 * 60 * 60 * 1000)), '1 year ago');
    });

    it('should return "2 years ago" for 730 days ago', () => {
      assert.strictEqual(formatRelativeTime(subtract(730 * 24 * 60 * 60 * 1000)), '2 years ago');
    });
  });

  describe('Boundary Cases', () => {
     const subtract = (ms: number) => new Date(NOW_TIMESTAMP - ms).toISOString();

    it('should handle 29 days (boundary case)', () => {
      // 29 days is 4 weeks + 1 day. diffWeeks = 4. diffMonths = 0.
      // Should fall into "weeks ago" because diffMonths is 0 (due to fix).
      const result = formatRelativeTime(subtract(29 * 24 * 60 * 60 * 1000));
      assert.strictEqual(result, '4 weeks ago');
    });
  });
});
