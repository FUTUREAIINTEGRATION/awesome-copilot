import { test, mock, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';

// 1. Setup Mocks
// We need to define mock functions that we can control in our tests.
const readFileSyncMock = mock.fn();
const yamlLoadMock = mock.fn();
const consoleErrorMock = mock.fn();

// Mock 'fs' module
mock.module('fs', {
  defaultExport: {
    readFileSync: readFileSyncMock,
    existsSync: mock.fn(),
    statSync: mock.fn(),
    readdirSync: mock.fn(),
  },
  namedExports: {
    readFileSync: readFileSyncMock,
    existsSync: mock.fn(),
    statSync: mock.fn(),
    readdirSync: mock.fn(),
  },
});

// Mock 'js-yaml' module
mock.module('js-yaml', {
  defaultExport: {
    load: yamlLoadMock,
    JSON_SCHEMA: { id: 'json-schema' },
  },
  namedExports: {
    load: yamlLoadMock,
    JSON_SCHEMA: { id: 'json-schema' },
  },
});

// Mock 'vfile' and 'vfile-matter' to satisfy imports in yaml-parser.mjs
mock.module('vfile', {
  namedExports: {
    VFile: class {
      constructor({ path, value }) {
        this.path = path;
        this.value = value;
        this.data = {};
      }
    },
  },
});

mock.module('vfile-matter', {
  namedExports: {
    matter: mock.fn((file) => {
      file.data.matter = {};
    }),
  },
});

// 2. Import Module Under Test
// We use dynamic import to ensure the mocks are registered before the module is loaded.
let parseCollectionYaml;

// Helper to suppress console.error during tests
const originalConsoleError = console.error;

describe('yaml-parser.mjs', () => {
  before(async () => {
    const mod = await import('./yaml-parser.mjs');
    parseCollectionYaml = mod.parseCollectionYaml;
  });

  beforeEach(() => {
    // Reset mocks before each test
    readFileSyncMock.mock.resetCalls();
    yamlLoadMock.mock.resetCalls();
    consoleErrorMock.mock.resetCalls();

    // Mock console.error to avoid polluting output
    console.error = consoleErrorMock;
  });

  after(() => {
    console.error = originalConsoleError;
  });

  test('parseCollectionYaml returns parsed object for valid YAML', () => {
    const filePath = 'valid.yml';
    const yamlContent = 'key: value';
    const parsedObject = { key: 'value' };

    // Setup mocks
    readFileSyncMock.mock.mockImplementation(() => yamlContent);
    yamlLoadMock.mock.mockImplementation(() => parsedObject);

    // Execute
    const result = parseCollectionYaml(filePath);

    // Assert
    assert.deepStrictEqual(result, parsedObject);
    assert.strictEqual(readFileSyncMock.mock.calls.length, 1);
    assert.strictEqual(readFileSyncMock.mock.calls[0].arguments[0], filePath);
    assert.strictEqual(readFileSyncMock.mock.calls[0].arguments[1], 'utf8');

    assert.strictEqual(yamlLoadMock.mock.calls.length, 1);
    assert.strictEqual(yamlLoadMock.mock.calls[0].arguments[0], yamlContent);
  });

  test('parseCollectionYaml returns null and logs error when file read fails', () => {
    const filePath = 'missing.yml';
    const error = new Error('File not found');

    // Setup mocks
    readFileSyncMock.mock.mockImplementation(() => {
      throw error;
    });

    // Execute
    const result = parseCollectionYaml(filePath);

    // Assert
    assert.strictEqual(result, null);
    assert.strictEqual(readFileSyncMock.mock.calls.length, 1);
    assert.strictEqual(yamlLoadMock.mock.calls.length, 0); // Should not reach yaml parsing

    // Verify error logging
    assert.strictEqual(consoleErrorMock.mock.calls.length, 1);
    const logMessage = consoleErrorMock.mock.calls[0].arguments[0];
    assert.ok(logMessage.includes(`Error processing file ${filePath}`));
    assert.ok(logMessage.includes(error.message));
  });

  test('parseCollectionYaml returns null and logs error when YAML parsing fails', () => {
    const filePath = 'invalid.yml';
    const yamlContent = 'invalid: yaml: : content';
    const error = new Error('YAML syntax error');

    // Setup mocks
    readFileSyncMock.mock.mockImplementation(() => yamlContent);
    yamlLoadMock.mock.mockImplementation(() => {
      throw error;
    });

    // Execute
    const result = parseCollectionYaml(filePath);

    // Assert
    assert.strictEqual(result, null);
    assert.strictEqual(readFileSyncMock.mock.calls.length, 1);
    assert.strictEqual(yamlLoadMock.mock.calls.length, 1);

    // Verify error logging
    assert.strictEqual(consoleErrorMock.mock.calls.length, 1);
    const logMessage = consoleErrorMock.mock.calls[0].arguments[0];
    assert.ok(logMessage.includes(`Error processing file ${filePath}`));
    assert.ok(logMessage.includes(error.message));
  });

  test('parseCollectionYaml returns undefined for empty file (default yaml behavior)', () => {
    const filePath = 'empty.yml';
    const yamlContent = '';

    // Setup mocks
    readFileSyncMock.mock.mockImplementation(() => yamlContent);
    yamlLoadMock.mock.mockImplementation(() => undefined);

    // Execute
    const result = parseCollectionYaml(filePath);

    // Assert
    assert.strictEqual(result, undefined);
    assert.strictEqual(readFileSyncMock.mock.calls.length, 1);
    assert.strictEqual(yamlLoadMock.mock.calls.length, 1);
    assert.strictEqual(consoleErrorMock.mock.calls.length, 0);
  });
});
