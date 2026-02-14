import { test } from 'node:test';
import assert from 'node:assert';
import { escapeHtml } from './utils.ts';

test('escapeHtml should escape special characters', () => {
  const input = 'Hello & < > " \' World';
  // Note: Standard HTML escaping might encode ' as &#39; or &apos; or leave it if context is safe,
  // but for XSS prevention in attributes, we want to be safe.
  // The browser DOM implementation usually escapes:
  // & -> &amp;
  // < -> &lt;
  // > -> &gt;
  // " -> &quot;
  // ' -> &#39; (or similar)
  // Let's see what the refactored implementation will target.
  const expected = 'Hello &amp; &lt; &gt; &quot; &#039; World';
  const actual = escapeHtml(input);
  assert.strictEqual(actual, expected);
});

test('escapeHtml should handle strings with no special characters', () => {
  const input = 'Hello World';
  const expected = 'Hello World';
  const actual = escapeHtml(input);
  assert.strictEqual(actual, expected);
});

test('escapeHtml should handle mixed characters', () => {
  const input = '<script>alert("XSS")</script>';
  const expected = '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;';
  const actual = escapeHtml(input);
  assert.strictEqual(actual, expected);
});
