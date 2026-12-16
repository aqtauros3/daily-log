import type { ItchDay, ItchLevel, ItchRecord, ItchSlot, SkinState } from './types';
import { SKIN_STATES } from './types';

const SLOT_KEYS = ['morning', 'noon', 'night', 'unspecified'] as const;

function cleanRecord(raw: unknown): ItchRecord | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  if (![0, 1, 2, 3].includes(r.level as number)) return undefined;
  return {
    level: r.level as ItchLevel,
    skin: Array.isArray(r.skin) ? r.skin.filter((s): s is SkinState => SKIN_STATES.includes(s)) : [],
    comment: typeof r.comment === 'string' ? r.comment : '',
  };
}

/**
 * Accepts both shapes: the old single record `{level, skin, comment}` (kept as
 * `unspecified`, since its time of day is unknown) and the per-slot object.
 */
export function normalizeItch(raw: unknown): ItchDay | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  if ('level' in raw) {
    const rec = cleanRecord(raw);
    return rec ? { unspecified: rec } : undefined;
  }
  const out: ItchDay = {};
  for (const k of SLOT_KEYS) {
    const rec = cleanRecord((raw as Record<string, unknown>)[k]);
    if (rec) out[k] = rec;
  }
  return Object.keys(out).length ? out : undefined;
}

/** Entries in display order: 朝, 昼, 晩, then 時間帯なし. */
export function itchEntries(day: ItchDay | undefined) {
  return SLOT_KEYS.flatMap((k) => (day?.[k] ? [[k, day[k]!] as const] : []));
}

/** Worst level of the day (or of one slot), for the calendar and graph. */
export function itchLevel(day: ItchDay | undefined, slot: ItchSlot | 'max' = 'max'): number | undefined {
  if (slot !== 'max') return day?.[slot]?.level;
  const levels = itchEntries(day).map(([, r]) => r.level);
  return levels.length ? Math.max(...levels) : undefined;
}

/** Slot to open by default: by the clock for today, else the first empty slot. */
export function defaultSlot(day: ItchDay | undefined, isToday: boolean): ItchSlot {
  if (isToday) {
    const h = new Date().getHours();
    return h < 11 ? 'morning' : h < 17 ? 'noon' : 'night';
  }
  return (['morning', 'noon', 'night'] as const).find((k) => !day?.[k]) ?? 'morning';
}
