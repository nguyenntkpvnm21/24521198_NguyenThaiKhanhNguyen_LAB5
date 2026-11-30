import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerWebMcpTools } from './webmcp.js';

const makeTool = (name) => ({
  name,
  description: `${name} tool`,
  inputSchema: { type: 'object', properties: {} },
  execute: async () => 'ok',
});

afterEach(() => {
  delete document.modelContext;
});

describe('registerWebMcpTools', () => {
  it('returns a harmless cleanup when WebMCP is not supported', () => {
    const cleanup = registerWebMcpTools([makeTool('a')]);
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });

  it('registers every tool with one shared abort signal', () => {
    const registerTool = vi.fn(async () => undefined);
    document.modelContext = { registerTool };
    const tools = [makeTool('a'), makeTool('b')];
    registerWebMcpTools(tools);
    expect(registerTool).toHaveBeenCalledTimes(2);
    expect(registerTool.mock.calls[0][0]).toBe(tools[0]);
    expect(registerTool.mock.calls[1][0]).toBe(tools[1]);
    const first = registerTool.mock.calls[0][1].signal;
    const second = registerTool.mock.calls[1][1].signal;
    expect(first).toBe(second);
  });

  it('aborts the shared signal on cleanup', () => {
    const registerTool = vi.fn(async () => undefined);
    document.modelContext = { registerTool };
    const cleanup = registerWebMcpTools([makeTool('a')]);
    const { signal } = registerTool.mock.calls[0][1];
    expect(signal.aborted).toBe(false);
    cleanup();
    expect(signal.aborted).toBe(true);
  });

  it('does not throw when registerTool throws or rejects', async () => {
    document.modelContext = {
      registerTool: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error('duplicate name');
        })
        .mockImplementationOnce(async () => {
          throw new Error('rejected');
        }),
    };
    expect(() => registerWebMcpTools([makeTool('a'), makeTool('b')])).not.toThrow();
    await Promise.resolve();
  });
});