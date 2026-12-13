import { useMemo, useState } from 'react';
import { fromKey, kanjiDay, wafuMonth, weekday } from '../lib/date';
import type { Records } from '../lib/types';

interface Props {
  records: Records;
  onOpenDay: (key: string) => void;
  onDelete: (key: string, memoId: string) => void;
}

/** All memos across days, newest first, filterable by tag. */
export function MemoScreen({ records, onOpenDay, onDelete }: Props) {
  const [tag, setTag] = useState<string | null>(null);

  const days = useMemo(
    () => Object.entries(records)
      .filter(([, r]) => r.memos?.length)
      .sort(([a], [b]) => (a < b ? 1 : -1)),
    [records],
  );
  const tags = useMemo(() => {
    const count = new Map<string, number>();
    for (const [, r] of days) for (const m of r.memos!) if (m.tag) count.set(m.tag, (count.get(m.tag) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [days]);

  const visible = days
    .map(([key, r]) => [key, r.memos!.filter((m) => !tag || m.tag === tag)] as const)
    .filter(([, ms]) => ms.length);

  return (
    <div className="screen">
      <header className="screen-header ruled">
        <h1 className="month-title">メモ<span>{visible.reduce((n, [, ms]) => n + ms.length, 0)}件</span></h1>
      </header>

      {tags.length > 0 && (
        <div className="filter-row" role="group" aria-label="タグで絞り込み">
          <button type="button" className="chip-btn" aria-pressed={tag === null} onClick={() => setTag(null)}>すべて</button>
          {tags.map(([t, n]) => (
            <button key={t} type="button" className="chip-btn" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
              {t}<span className="count">{n}</span>
            </button>
          ))}
        </div>
      )}

      <main className="list-body">
        {visible.length === 0 && <p className="empty" style={{ fontSize: 13 }}>まだメモがありません。日の記録の ＋ から追加できます。</p>}
        {visible.map(([key, ms]) => {
          const d = fromKey(key);
          return (
            <section key={key} className="memo-day">
              <button type="button" className="memo-day-head" onClick={() => onOpenDay(key)}>
                <span className="serif">{kanjiDay(d.getDate())}（{weekday(key)}）</span>
                <span className="muted">{d.getFullYear()} · {wafuMonth(d.getMonth())} ›</span>
              </button>
              {ms.map((m) => (
                <div key={m.id} className="memo-row memo-item">
                  {m.tag && <span className="tag">{m.tag}</span>}
                  <span style={{ flex: 1 }}>{m.text}</span>
                  <button type="button" className="icon-btn" aria-label={`「${m.text}」を削除`}
                    onClick={() => { if (confirm('このメモを削除しますか？')) onDelete(key, m.id); }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                </div>
              ))}
            </section>
          );
        })}
      </main>
    </div>
  );
}
