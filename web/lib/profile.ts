// The learner's profile: five short answers kept only on this device. It configures the whole app.
export const TARGETS = [
  { code: "en-US", label: "English (American)" },
  { code: "en-GB", label: "English (British)" },
  { code: "fr-FR", label: "French" },
  { code: "es-ES", label: "Spanish" },
  { code: "de-DE", label: "German" },
  { code: "it-IT", label: "Italian" },
  { code: "pt-BR", label: "Portuguese (Brazil)" },
] as const;

export const NATIVES = [
  "French", "Spanish", "German", "Italian", "Portuguese", "Arabic",
  "Chinese (Mandarin)", "Japanese", "Hindi", "Russian", "Vietnamese", "Other",
] as const;

export const USES = [
  { value: "Study", sub: "Lectures, class, group work" },
  { value: "Work", sub: "Meetings, calls, presentations" },
  { value: "Everyday life", sub: "Shops, small talk, getting help" },
] as const;
export type Use = (typeof USES)[number]["value"];

export const HARDS = [
  "People ask me to repeat myself",
  "I sound flat or robotic",
  "I speak too slowly or hesitate",
  "Certain sounds, like TH or R",
  "I freeze or feel nervous",
] as const;
export type Hard = (typeof HARDS)[number];

export const SOONS = ["A presentation", "A job interview", "An exam", "Nothing specific"] as const;
export type Soon = (typeof SOONS)[number];

export const MINS = [5, 10, 15] as const;

export type Profile = {
  target: string; // BCP 47 code of the language being learned
  native: string; // first language, "" until answered
  use: Use[];
  hard: Hard[];
  mins: number; // daily goal in minutes
  soon: Soon;
  name: string;
  voiceName: string; // "" = automatic (best voice on the device)
  onboarded: boolean;
};

export const EMPTY: Profile = {
  target: "en-US", native: "", use: [], hard: [], mins: 10, soon: "Nothing specific", name: "", voiceName: "", onboarded: false,
};

const only = <T extends string>(v: unknown, allowed: readonly T[]): T[] =>
  Array.isArray(v) ? (v.filter((x): x is T => allowed.includes(x as T)) as T[]) : [];

/** Reads a saved profile; falls back to migrating the older settings (language, voice, role). */
export function parseProfile(raw: string | null, legacy: string | null): Profile {
  try {
    if (raw) {
      const p = JSON.parse(raw) as Partial<Profile>;
      return {
        target: TARGETS.some((t) => t.code === p.target) ? (p.target as string) : EMPTY.target,
        native: typeof p.native === "string" ? p.native.slice(0, 40) : "",
        use: only(p.use, USES.map((u) => u.value)),
        hard: only(p.hard, HARDS),
        mins: (MINS as readonly number[]).includes(p.mins as number) ? (p.mins as number) : EMPTY.mins,
        soon: (SOONS as readonly string[]).includes(p.soon as string) ? (p.soon as Soon) : EMPTY.soon,
        name: typeof p.name === "string" ? p.name.slice(0, 30) : "",
        voiceName: typeof p.voiceName === "string" ? p.voiceName.slice(0, 120) : "",
        onboarded: p.onboarded === true,
      };
    }
    if (legacy) {
      const o = JSON.parse(legacy) as { target?: string; native?: string; voiceName?: string; role?: string; onboarded?: boolean };
      return {
        ...EMPTY,
        target: TARGETS.some((t) => t.code === o.target) ? (o.target as string) : EMPTY.target,
        native: typeof o.native === "string" ? o.native.slice(0, 40) : "",
        voiceName: typeof o.voiceName === "string" ? o.voiceName.slice(0, 120) : "",
        use: o.role === "student" ? ["Study"] : o.role === "worker" ? ["Work"] : [],
        onboarded: o.onboarded === true,
      };
    }
  } catch {
    /* fall through to an empty profile */
  }
  return EMPTY;
}

const KEY = "sayit-profile";
const LEGACY = "sayit-settings";

export function loadProfile(): Profile {
  try {
    return parseProfile(localStorage.getItem(KEY), localStorage.getItem(LEGACY));
  } catch {
    return EMPTY;
  }
}

export function saveProfile(p: Profile): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage can be blocked; the profile then lasts for the visit only */
  }
}

/** Removes the profile and all history from this device. */
export function clearAll(): void {
  try {
    for (const k of [KEY, LEGACY, "sayit-history", "sayit-gemini-key", "sayit-anthropic-key", "sayit-rules"]) localStorage.removeItem(k);
  } catch {
    /* ignore */
  }
}

export const targetLabel = (code: string): string => TARGETS.find((t) => t.code === code)?.label ?? code;

/** Who the coach is talking to, derived from where the learner uses English. */
export function audienceOf(p: Pick<Profile, "use">): "student" | "worker" | "general" {
  const study = p.use.includes("Study");
  const work = p.use.includes("Work");
  return study && !work ? "student" : work && !study ? "worker" : "general";
}
