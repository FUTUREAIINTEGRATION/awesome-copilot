import { describe, it } from 'node:test';
import assert from 'node:assert';
import { extractAgentMetadata } from './yaml-parser.mjs';

describe('extractAgentMetadata', () => {
  it('should return null if parser returns null', () => {
    const mockParser = () => null;
    const result = extractAgentMetadata('any/path', mockParser);
    assert.strictEqual(result, null);
  });

  it('should return correct metadata for valid frontmatter', () => {
    const mockParser = () => ({
      name: 'Test Agent',
      description: 'A test agent',
      tools: ['tool1', 'tool2'],
      'mcp-servers': {
        server1: { command: 'cmd' }
      }
    });

    const result = extractAgentMetadata('any/path', mockParser);

    assert.deepStrictEqual(result, {
      name: 'Test Agent',
      description: 'A test agent',
      tools: ['tool1', 'tool2'],
      mcpServers: {
        server1: { command: 'cmd' }
      }
    });
  });

  it('should handle missing optional fields with null', () => {
    const mockParser = () => ({
      // name missing
      // description missing
      tools: [],
      'mcp-servers': {}
    });

    const result = extractAgentMetadata('any/path', mockParser);

    assert.strictEqual(result.name, null);
    assert.strictEqual(result.description, null);
    assert.deepStrictEqual(result.tools, []);
    assert.deepStrictEqual(result.mcpServers, {});
  });

  it('should treat non-string name/description as null', () => {
     const mockParser = () => ({
      name: 123, // Invalid type
      description: {}, // Invalid type
      tools: [],
      'mcp-servers': {}
    });

    const result = extractAgentMetadata('any/path', mockParser);

    assert.strictEqual(result.name, null);
    assert.strictEqual(result.description, null);
  });

  it('should provide default empty arrays/objects for missing tools/mcp-servers', () => {
    const mockParser = () => ({
      name: 'Test',
      description: 'Desc'
      // tools missing
      // mcp-servers missing
    });

    const result = extractAgentMetadata('any/path', mockParser);

    assert.deepStrictEqual(result.tools, []);
    assert.deepStrictEqual(result.mcpServers, {});
  });
});
