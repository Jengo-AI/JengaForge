export interface ChatHistoryEntry {
  role: "user" | "model";
  parts: { text: string }[];
}

export function readJsonObject(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function parseChatHistory(value: unknown): ChatHistoryEntry[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;

  const history: ChatHistoryEntry[] = [];
  for (const item of value.slice(-10)) {
    const entry = readJsonObject(item);
    if (!entry || (entry.role !== "user" && entry.role !== "model")) return null;
    const rawParts: unknown[] = entry.parts === undefined ? [{ text: entry.text }] : Array.isArray(entry.parts) ? entry.parts : [];
    if (rawParts.length < 1 || rawParts.length > 4) return null;

    const parts: ChatHistoryEntry["parts"] = [];
    for (const item of rawParts) {
      const text = readJsonObject(item)?.text;
      if (typeof text !== "string" || !text.trim()) return null;
      parts.push({ text: text.slice(0, 1000) });
    }
    history.push({ role: entry.role, parts });
  }
  const firstUser = history.findIndex(entry => entry.role === "user");
  return firstUser < 0 ? [] : history.slice(firstUser);
}
