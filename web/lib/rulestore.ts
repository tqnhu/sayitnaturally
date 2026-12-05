import { parseRules, type RuleSave } from "./rules.ts";

export const RULES_KEY = "sayit-rules";

export function loadRules(): RuleSave {
  try {
    return parseRules(localStorage.getItem(RULES_KEY));
  } catch {
    return { met: [], got: [] };
  }
}

function save(r: RuleSave): RuleSave {
  try {
    localStorage.setItem(RULES_KEY, JSON.stringify(r));
  } catch {
    /* ignore */
  }
  return r;
}

/** Remember that a rule has been shown in coaching, so it counts as "practising". */
export function markMet(ids: string[]): RuleSave {
  const r = loadRules();
  return save({ ...r, met: [...new Set([...r.met, ...ids])] });
}

export function setGot(id: string, on: boolean): RuleSave {
  const r = loadRules();
  return save({ ...r, got: on ? [...new Set([...r.got, id])] : r.got.filter((x) => x !== id) });
}
