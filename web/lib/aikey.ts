// An optional Anthropic API key, kept only in this browser. It is sent only to api.anthropic.com, never to our server.
const KEY = "sayit-anthropic-key";

export const isValidKey = (k: string): boolean => /^sk-ant-[A-Za-z0-9_-]{20,300}$/.test(k.trim());

export function getKey(): string {
  try {
    const k = localStorage.getItem(KEY) ?? "";
    return isValidKey(k) ? k : "";
  } catch {
    return "";
  }
}

export function setKey(k: string): boolean {
  if (!isValidKey(k)) return false;
  try {
    localStorage.setItem(KEY, k.trim());
    return true;
  } catch {
    return false;
  }
}

export function clearKey(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Shows enough of a key to recognise it without exposing it. */
export const maskKey = (k: string): string => (k.length > 14 ? `${k.slice(0, 10)}…${k.slice(-4)}` : "");
