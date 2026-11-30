// Registers tools through the WebMCP imperative API when the browser has it.
// Best effort: an unsupported browser or a failed registration must never break the page.
const noop = () => {};

export function registerWebMcpTools(tools) {
  const modelContext = typeof document === 'undefined' ? undefined : document.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== 'function') return noop;

  const controller = new AbortController();
  for (const tool of tools) {
    try {
      Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(noop);
    } catch {
      // Registration failed synchronously (for example a duplicate name); skip this tool.
    }
  }
  return () => controller.abort();
}