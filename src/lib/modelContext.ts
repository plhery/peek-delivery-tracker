/**
 * WebMCP (https://webmachinelearning.github.io/webmcp/): the tools a page gives an agent built into the browser, such as
 * Gemini in Chrome. Kept apart and light: the landing asks whether the browser has it before fetching anything for it.
 */

/** What a tool tells the agent of itself, each false when left out. */
export interface ModelContextToolAnnotations {
  /** It changes nothing. */
  readOnlyHint?: boolean;
  /** What it gives back holds words the page doesn't control, such as a carrier's. */
  untrustedContentHint?: boolean;
  /** It does something the user may not want done without asking them. */
  consequentialHint?: boolean;
}

export interface ModelContextTool {
  name: string;
  title?: string;
  description: string;
  inputSchema?: object;
  annotations?: ModelContextToolAnnotations;
  /** The call: its arguments, and a signal that aborts when the agent gives up on it. */
  execute: (input: unknown, options?: { signal?: AbortSignal }) => Promise<unknown>;
}

export interface ModelContext {
  /** Gives the agent `tool` until `signal` aborts. */
  registerTool: (tool: ModelContextTool, options?: { signal?: AbortSignal }) => Promise<void> | void;
}

/** The browser's WebMCP, on the document as the specification has it or on the navigator as earlier builds did; or null. */
export function modelContext(): ModelContext | null {
  if (typeof document === 'undefined') return null;
  const found = (document as { modelContext?: Partial<ModelContext> }).modelContext
    ?? (typeof navigator === 'undefined' ? undefined : (navigator as { modelContext?: Partial<ModelContext> }).modelContext);
  return typeof found?.registerTool === 'function' ? found as ModelContext : null;
}
