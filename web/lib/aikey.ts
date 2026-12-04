// An optional Gemini API key, kept only in this browser. It is sent only to Google's Gemini API, never to our server.
const KEY = "sayit-gemini-key";
const OLD_KEY = "sayit-anthropic-key"; // an earlier version asked for an Anthropic key; it is deleted when seen

export const isValidKey = (k: string): boolean => /^AIza[0-9A-Za-z_-]{30,60}$/.test(k.trim());

export function getKey(): string {
  try {
    localStorage.removeItem(OLD_KEY);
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
    localStorage.removeItem(OLD_KEY);
  } catch {
    /* ignore */
  }
}

/** Shows enough of a key to recognise it without exposing it. */
export const maskKey = (k: string): string => (k.length > 12 ? `${k.slice(0, 6)}…${k.slice(-4)}` : "");
