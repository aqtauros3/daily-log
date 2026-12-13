const WAFU_MONTHS = ['睦月', '如月', '弥生', '卯月', '皐月', '水無月', '文月', '葉月', '長月', '神無月', '霜月', '師走'];
export const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const KANJI_DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

export function toKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

export function todayKey(): string {
  return toKey(new Date());
}

export function wafuMonth(monthIndex: number): string {
  return WAFU_MONTHS[monthIndex];
}

/** 3 → 三日, 12 → 十二日, 20 → 二十日, 31 → 三十一日 */
export function kanjiDay(n: number): string {
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const t = tens === 0 ? '' : (tens === 1 ? '' : KANJI_DIGITS[tens]) + '十';
  return `${t}${KANJI_DIGITS[ones]}日`;
}

export function weekday(key: string): string {
  return WEEKDAYS[fromKey(key).getDay()];
}

/** "12/3" */
export function shortDate(key: string): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
