import { useCallback, useEffect, useState } from 'react';
import type { DayRecord, Records } from './types';
import { ACCENTS } from './types';
import { normalizeItch } from './itch';

const RECORDS_KEY = 'daily-log:records:v1';
const ACCENT_KEY = 'daily-log:accent';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Upgrade saved data from older versions (single itch record → per time slot). */
function migrate(records: Records): Records {
  const out: Records = {};
  for (const [key, day] of Object.entries(records)) {
    const { itch, ...rest } = day;
    const norm = normalizeItch(itch);
    out[key] = norm ? { ...rest, itch: norm } : rest;
  }
  return out;
}

/** Records persisted in localStorage. `update` merges a patch into one day. */
export function useRecords() {
  const [records, setRecords] = useState<Records>(() => migrate(load(RECORDS_KEY, {})));

  useEffect(() => {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  }, [records]);

  const update = useCallback((key: string, patch: Partial<DayRecord>) => {
    setRecords((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }, []);

  const replaceAll = useCallback((next: Records) => setRecords(next), []);

  return { records, update, replaceAll };
}

export function useAccent() {
  const [accent, setAccent] = useState<string>(() => load(ACCENT_KEY, ACCENTS[0].value as string));
  useEffect(() => {
    localStorage.setItem(ACCENT_KEY, JSON.stringify(accent));
    document.documentElement.style.setProperty('--accent', accent);
  }, [accent]);
  return [accent, setAccent] as const;
}

/** Which kinds of entry a day has, for the calendar dots. */
export function dayMarks(r: DayRecord | undefined) {
  if (!r) return { basic: false, diary: false, memo: false };
  const basic =
    r.weight != null ||
    !!r.condition ||
    !!r.itch ||
    !!(r.workout && Object.values(r.workout).some((v) => v != null)) ||
    !!(r.meals && Object.values(r.meals).some(Boolean));
  return { basic, diary: !!r.diary, memo: !!r.memos?.length };
}
