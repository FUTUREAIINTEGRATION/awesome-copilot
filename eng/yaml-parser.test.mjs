import { test, mock } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import { extractMcpServers } from './yaml-parser.mjs';

test('extractMcpServers', async (t) => {
  await t.test('returns mcpServers keys when valid', () => {
    const mockContent = `---
mcp-servers:
  sqlite:
    type: stdio
    command: sqlite3
---
# Content`;

    const readFileSync = mock.method(fs, 'readFileSync', () => mockContent);

    try {
      const servers = extractMcpServers('foo.md');
      assert.deepStrictEqual(servers, ['sqlite']);
    } finally {
      readFileSync.mock.restore();
    }
  });

  await t.test('returns multiple mcpServers keys', () => {
    const mockContent = `---
mcp-servers:
  sqlite:
    type: stdio
  postgres:
    type: stdio
---
# Content`;

    const readFileSync = mock.method(fs, 'readFileSync', () => mockContent);

    try {
      const servers = extractMcpServers('foo.md');
      assert.deepStrictEqual(servers.sort(), ['postgres', 'sqlite']);
    } finally {
      readFileSync.mock.restore();
    }
  });

  await t.test('returns empty array when no mcpServers', () => {
    const mockContent = `---
name: test
---
# Content`;

    const readFileSync = mock.method(fs, 'readFileSync', () => mockContent);

    try {
      const servers = extractMcpServers('foo.md');
      assert.deepStrictEqual(servers, []);
    } finally {
      readFileSync.mock.restore();
    }
  });

  await t.test('returns empty array when mcpServers is empty', () => {
    const mockContent = `---
mcp-servers: {}
---
# Content`;

    const readFileSync = mock.method(fs, 'readFileSync', () => mockContent);

    try {
      const servers = extractMcpServers('foo.md');
      assert.deepStrictEqual(servers, []);
    } finally {
      readFileSync.mock.restore();
    }
  });

  await t.test('returns empty array on file read error', () => {
    const readFileSync = mock.method(fs, 'readFileSync', () => {
      throw new Error('File not found');
    });

    // Mock console.error to avoid noise
    const consoleError = mock.method(console, 'error', () => {});

    try {
      const servers = extractMcpServers('nonexistent.md');
      assert.deepStrictEqual(servers, []);

      // Verify error was logged
      assert.strictEqual(consoleError.mock.callCount(), 1);
    } finally {
      readFileSync.mock.restore();
      consoleError.mock.restore();
    }
  });

  await t.test('returns empty array on invalid yaml frontmatter', () => {
     // vfile-matter might throw or handle invalid yaml depending on implementation
     // If it throws, safeFileOperation catches it.
     const mockContent = `---
invalid: [ unclosed
---
`;
    const readFileSync = mock.method(fs, 'readFileSync', () => mockContent);
    const consoleError = mock.method(console, 'error', () => {});

    try {
      const servers = extractMcpServers('invalid.md');
      assert.deepStrictEqual(servers, []);
    } finally {
      readFileSync.mock.restore();
      consoleError.mock.restore();
    }
  });
});
