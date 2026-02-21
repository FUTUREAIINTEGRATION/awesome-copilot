import { describe, it } from 'node:test';
import assert from 'node:assert';
import { truncate } from './utils.ts';

describe('truncate', () => {
  it('should return empty string for undefined input', () => {
    assert.strictEqual(truncate(undefined, 10), '');
  });

  it('should return empty string for null input (if allowed by types)', () => {
    // Ideally should verify type safety, but at runtime it handles null/undefined similarly.
    // The implementation checks (!text), so null works too.
    // @ts-ignore
    assert.strictEqual(truncate(null, 10), '');
  });

  it('should return empty string for empty input', () => {
    assert.strictEqual(truncate('', 10), '');
  });

  it('should return original text if length is less than max length', () => {
    assert.strictEqual(truncate('short', 10), 'short');
  });

  it('should return original text if length is equal to max length', () => {
    assert.strictEqual(truncate('exact', 5), 'exact');
  });

  it('should truncate text if length is greater than max length', () => {
    assert.strictEqual(truncate('longer text', 6), 'longer...');
  });

  it('should handle whitespace correctly when truncating', () => {
    // "hello world" -> slice(0, 6) -> "hello " -> trim() -> "hello" -> "hello..."
    assert.strictEqual(truncate('hello world', 6), 'hello...');
  });

  it('should handle zero max length', () => {
    assert.strictEqual(truncate('text', 0), '...');
  });

  it('should handle large max length', () => {
    assert.strictEqual(truncate('text', 1000), 'text');
  });
});
