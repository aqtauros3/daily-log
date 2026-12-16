import type { DayRecord, Memo, Records } from './types';
import { MEALS } from './types';
import { normalizeItch } from './itch';
import { todayKey } from './date';

/**
 * Backup file format. Exported files stay on the user's device: they are never
 * uploaded anywhere, and `.gitignore` plus a CI check keep them out of the repo.
 */
export interface BackupFile {
  app: 'daily-log';
  /** 1: itch was one record per day. 2: itch per time slot (朝・昼・晩). */
  version: 1 | 2;
  exportedAt: string;
  accent?: string;
  records: Records;
}

const LAST_EXPORT_KEY = 'daily-log:last-export';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function backupFileName(): string {
  return `daily-log-${todayKey()}.json`;
}

export function lastExportAt(): string | null {
  return localStorage.getItem(LAST_EXPORT_KEY);
}

/**
 * Save the backup on the device. On iPhone this opens the share sheet
 * ("ファイルに保存" etc.); elsewhere it downloads the file.
 * Returns false if the user cancelled the share sheet.
 */
export async function exportBackup(records: Records, accent: string): Promise<boolean> {
  const data: BackupFile = { app: 'daily-log', version: 2, exportedAt: new Date().toISOString(), accent, records };
  const name = backupFileName();
  const file = new File([JSON.stringify(data, null, 2)], name, { type: 'application/json' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return false;
      throw e;
    }
  } else {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  localStorage.setItem(LAST_EXPORT_KEY, data.exportedAt);
  return true;
}

export class BackupError extends Error {}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

/** Keep only fields the app knows, with the right types. */
function cleanDay(raw: unknown): DayRecord {
  if (!raw || typeof raw !== 'object') return {};
  const r = raw as Record<string, unknown>;
  const day: DayRecord = {};
  if (num(r.weight) != null) day.weight = num(r.weight);
  if (day.weight != null && typeof r.weightTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.weightTime)) day.weightTime = r.weightTime;
  if (str(r.condition)) day.condition = str(r.condition);
  if (str(r.diary)) day.diary = str(r.diary);

  const itch = normalizeItch(r.itch);
  if (itch) day.itch = itch;

  const w = r.workout as Record<string, unknown> | undefined;
  if (w && typeof w === 'object') {
    const workout = { pushups: num(w.pushups), situps: num(w.situps), squats: num(w.squats) };
    if (Object.values(workout).some((v) => v != null)) day.workout = workout;
  }

  const m = r.meals as Record<string, unknown> | undefined;
  if (m && typeof m === 'object') {
    const meals = Object.fromEntries(MEALS.map(({ key }) => [key, str(m[key])]).filter(([, v]) => v));
    if (Object.keys(meals).length) day.meals = meals;
  }

  if (Array.isArray(r.memos)) {
    const memos: Memo[] = r.memos
      .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object' && !!str(x.text))
      .map((x) => ({ id: str(x.id) ?? crypto.randomUUID(), tag: typeof x.tag === 'string' ? x.tag : '', text: x.text as string }));
    if (memos.length) day.memos = memos;
  }
  return day;
}

/** Parse and validate a backup file's text. Throws BackupError with a Japanese message. */
export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError('JSON として読み込めませんでした。');
  }
  const d = data as Partial<BackupFile>;
  if (!d || d.app !== 'daily-log' || typeof d.records !== 'object' || d.records === null) {
    throw new BackupError('このアプリで書き出したファイルではありません。');
  }
  if (d.version !== 1 && d.version !== 2) throw new BackupError(`対応していない形式です（version ${String(d.version)}）。`);

  const records: Records = {};
  for (const [key, raw] of Object.entries(d.records)) {
    if (!DATE_RE.test(key)) continue;
    const day = cleanDay(raw);
    if (Object.keys(day).length) records[key] = day;
  }
  return { app: 'daily-log', version: 2, exportedAt: String(d.exportedAt ?? ''), accent: str(d.accent), records };
}

/** Merge: the file wins field by field (itch: slot by slot) for the same day; memos are combined by id. */
export function mergeRecords(current: Records, incoming: Records): Records {
  const out: Records = { ...current };
  for (const [key, day] of Object.entries(incoming)) {
    const cur = current[key] ?? {};
    const memos = [...(cur.memos ?? [])];
    for (const m of day.memos ?? []) if (!memos.some((x) => x.id === m.id)) memos.push(m);
    const itch = cur.itch || day.itch ? { ...cur.itch, ...day.itch } : undefined;
    out[key] = { ...cur, ...day, ...(itch ? { itch } : {}), ...(memos.length ? { memos } : {}) };
  }
  return out;
}
