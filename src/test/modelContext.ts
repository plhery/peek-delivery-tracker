import { onTestFinished, vi } from 'vitest';
import type { ModelContextTool } from '../lib/modelContext';

/**
 * A browser's WebMCP, as the specification has it on `document.modelContext`: it keeps each tool until its signal aborts,
 * refuses a name it already holds, and calls a tool as an agent would. Gone when the test ends.
 */
export function fakeModelContext(on: 'document' | 'navigator' = 'document') {
  const tools = new Map<string, ModelContextTool>();
  const registerTool = vi.fn(async (tool: ModelContextTool, options?: { signal?: AbortSignal }) => {
    if (tools.has(tool.name)) throw new DOMException(`${tool.name} is taken`, 'InvalidStateError');
    if (options?.signal?.aborted) return;
    tools.set(tool.name, tool);
    options?.signal?.addEventListener('abort', () => { if (tools.get(tool.name) === tool) tools.delete(tool.name); }, { once: true });
  });
  const target = on === 'document' ? document : navigator;
  Object.defineProperty(target, 'modelContext', { value: { registerTool }, configurable: true });
  onTestFinished(() => { delete (target as { modelContext?: unknown }).modelContext; });
  /** Calls `name` as an agent would, with `input`; `signal` is the call's own. */
  const call = (name: string, input: unknown = {}, signal: AbortSignal = new AbortController().signal) => {
    const tool = tools.get(name);
    if (!tool) throw new Error(`No tool named ${name}`);
    return tool.execute(input, { signal });
  };
  return { tools, registerTool, call };
}
