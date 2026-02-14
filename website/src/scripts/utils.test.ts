import { describe, it } from 'node:test';
import assert from 'node:assert';
import { getVSCodeInstallUrl } from './utils.ts';

describe('getVSCodeInstallUrl', () => {
  it('should generate correct URL for instructions type', () => {
    const url = getVSCodeInstallUrl('instructions', 'test.md');
    const expectedRawUrl = encodeURIComponent('https://raw.githubusercontent.com/github/awesome-copilot/main/test.md');
    const expectedInnerUrl = encodeURIComponent(`vscode:chat-instructions/install?url=${expectedRawUrl}`);
    const expectedUrl = `https://aka.ms/awesome-copilot/install/instructions?url=${expectedInnerUrl}`;

    assert.strictEqual(url, expectedUrl);
  });

  it('should generate correct URL for prompt type', () => {
    const url = getVSCodeInstallUrl('prompt', 'prompts/test.prompt.md');
    const expectedRawUrl = encodeURIComponent('https://raw.githubusercontent.com/github/awesome-copilot/main/prompts/test.prompt.md');
    const expectedInnerUrl = encodeURIComponent(`vscode:chat-prompt/install?url=${expectedRawUrl}`);
    const expectedUrl = `https://aka.ms/awesome-copilot/install/prompt?url=${expectedInnerUrl}`;

    assert.strictEqual(url, expectedUrl);
  });

  it('should generate correct URL for agent type', () => {
    const url = getVSCodeInstallUrl('agent', 'agents/test.agent.md');
    const expectedRawUrl = encodeURIComponent('https://raw.githubusercontent.com/github/awesome-copilot/main/agents/test.agent.md');
    const expectedInnerUrl = encodeURIComponent(`vscode:chat-agent/install?url=${expectedRawUrl}`);
    const expectedUrl = `https://aka.ms/awesome-copilot/install/agent?url=${expectedInnerUrl}`;

    assert.strictEqual(url, expectedUrl);
  });

  it('should support VS Code Insiders', () => {
    const url = getVSCodeInstallUrl('instructions', 'test.md', true);
    const expectedRawUrl = encodeURIComponent('https://raw.githubusercontent.com/github/awesome-copilot/main/test.md');
    // Note: vscode-insiders scheme instead of vscode
    const expectedInnerUrl = encodeURIComponent(`vscode-insiders:chat-instructions/install?url=${expectedRawUrl}`);
    const expectedUrl = `https://aka.ms/awesome-copilot/install/instructions?url=${expectedInnerUrl}`;

    assert.strictEqual(url, expectedUrl);
  });

  it('should return null for invalid type', () => {
    const url = getVSCodeInstallUrl('unknown-type', 'test.md');
    assert.strictEqual(url, null);
  });

  it('should handle special characters in file path', () => {
    const filePath = 'folder/test file & more.md';
    const url = getVSCodeInstallUrl('instructions', filePath);

    // The filePath is used in rawUrl
    const rawUrlBase = 'https://raw.githubusercontent.com/github/awesome-copilot/main';
    // When constructing rawUrl, the function does: `${REPO_BASE_URL}/${filePath}`
    // It does NOT encode the filePath part inside the function before appending.
    // However, it IS encoded when used as a query param in innerUrl.

    const rawUrl = `${rawUrlBase}/${filePath}`;
    const encodedRawUrl = encodeURIComponent(rawUrl);

    const expectedInnerUrl = encodeURIComponent(`vscode:chat-instructions/install?url=${encodedRawUrl}`);
    const expectedUrl = `https://aka.ms/awesome-copilot/install/instructions?url=${expectedInnerUrl}`;

    assert.strictEqual(url, expectedUrl);
  });
});
