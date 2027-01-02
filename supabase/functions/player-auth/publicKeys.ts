/** Public keys may be provided as a named JSON map or as a legacy plain value. */
export function publicKeysFromEnvironment(...values: Array<string | undefined>): string[] {
  const keys = new Set<string>();
  for (const value of values) {
    const raw = value?.trim();
    if (!raw) continue;
    try {
      const parsed: unknown = JSON.parse(raw);
      const entries = typeof parsed === "string" ? [parsed]
        : parsed && typeof parsed === "object" && !Array.isArray(parsed) ? Object.values(parsed) : [];
      for (const entry of entries) {
        if (typeof entry === "string" && entry.trim()) keys.add(entry.trim());
      }
    } catch {
      keys.add(raw);
    }
  }
  return [...keys];
}

export function acceptedPublicKey(header: string | null, allowed: readonly string[]): string | null {
  const key = header?.trim();
  return key && allowed.includes(key) ? key : null;
}