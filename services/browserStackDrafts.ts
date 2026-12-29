export const LEGACY_STACKS_KEY = 'user_stacks';

export interface BrowserStackDraft {
  name: string;
  toolIds: string[];
}

export function parseBrowserStackDrafts(raw: string | null): BrowserStackDraft[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      const record = item as { name?: unknown; toolIds?: unknown; tools?: unknown };
      const name = typeof record.name === 'string' ? record.name.trim().slice(0, 99) : '';
      if (!name) return [];
      const source = Array.isArray(record.toolIds) ? record.toolIds : Array.isArray(record.tools) ? record.tools : [];
      const toolIds = source.filter((id): id is string => typeof id === 'string' && id.trim().length > 0).slice(0, 100);
      return [{ name, toolIds }];
    });
  } catch {
    return [];
  }
}

export function readBrowserStackDrafts(): BrowserStackDraft[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    return parseBrowserStackDrafts(localStorage.getItem(LEGACY_STACKS_KEY));
  } catch {
    return [];
  }
}

export function clearBrowserStackDrafts(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(LEGACY_STACKS_KEY);
  } catch {
    // Ignore storage access failures on locked-down browsers.
  }
}
