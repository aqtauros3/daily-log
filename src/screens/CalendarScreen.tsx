import { Pager } from '../components/ui';
import { fromKey, kanjiDay, toKey, todayKey, wafuMonth, weekday, WEEKDAYS } from '../lib/date';
import { itchLevel } from '../lib/itch';
import { dayMarks } from '../lib/store';
import type { Records } from '../lib/types';

interface Props {
  month: { year: number; month: number };
  selectedKey: string;
  records: Records;
  onChangeMonth: (delta: number) => void;
  onSelect: (key: string) => void;
  onOpenDay: (key: string) => void;
}

export function CalendarScreen({ month, selectedKey, records, onChangeMonth, onSelect, onOpenDay }: Props) {
  const today = todayKey();
  const first = new Date(month.year, month.month, 1);
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();
  const cells: (string | null)[] = Array(first.getDay()).fill(null);
  for (let n = 1; n <= daysInMonth; n++) cells.push(toKey(new Date(month.year, month.month, n)));
  while (cells.length % 7) cells.push(null);

  const sel = records[selectedKey];
  const workoutTotal = sel?.workout ? Object.values(sel.workout).reduce((a, b) => a + (b ?? 0), 0) : undefined;

  return (
    <div className="screen">
      <header className="screen-header">
        <h1 className="month-title">{wafuMonth(month.month)}<span>{month.year}</span></h1>
        <Pager prevLabel="前の月" nextLabel="次の月" onPrev={() => onChangeMonth(-1)} onNext={() => onChangeMonth(1)} />
      </header>

      <div className="weekdays" aria-hidden="true">
        {WEEKDAYS.map((w, i) => <span key={w} className={i === 0 ? 'sun' : undefined}>{w}</span>)}
      </div>

      <div className="month-grid">
        {cells.map((key, i) => {
          if (!key) return <span key={`e${i}`} aria-hidden="true" />;
          const n = fromKey(key).getDate();
          const m = dayMarks(records[key]);
          const cls = ['cal-day', key === today && 'today', key > today && 'future', key === selectedKey && key !== today && 'selected']
            .filter(Boolean).join(' ');
          return (
            <button key={key} type="button" className={cls} aria-label={`${month.month + 1}月${n}日`}
              aria-pressed={key === selectedKey} onClick={() => onSelect(key)} onDoubleClick={() => onOpenDay(key)}>
              <span className="num">{n}</span>
              <span className="dots">
                {m.basic && <span className="dot basic" />}
                {m.diary && <span className="dot diary" />}
                {m.memo && <span className="dot memo" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="legend">
        <span><span className="dot basic" />基本欄</span>
        <span><span className="dot diary" />日記</span>
        <span><span className="dot memo" />メモ</span>
      </div>

      <section className="day-summary" aria-label="選択した日">
        <div className="section-head">
          <h2>{kanjiDay(fromKey(selectedKey).getDate())}（{weekday(selectedKey)}）</h2>
          <button type="button" className="link-btn" onClick={() => onOpenDay(selectedKey)}>開く ›</button>
        </div>
        <div className="summary-stats">
          <div>体重 <b>{sel?.weight?.toFixed(1) ?? '—'}</b>{sel?.weightTime && <span className="muted"> {sel.weightTime.replace(/^0(\d)/, '$1')}</span>}</div>
          <div>筋トレ <b>{workoutTotal ?? '—'}</b></div>
          <div>痒み <b>{itchLevel(sel?.itch) != null ? `${itchLevel(sel?.itch)}/3` : '—'}</b></div>
        </div>
        <p className={`summary-diary${sel?.diary ? '' : ' empty'}`}>{sel?.diary || '日記は未記入'}</p>
      </section>
    </div>
  );
}
