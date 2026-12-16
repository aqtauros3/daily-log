import { useEffect, useRef, type ReactNode } from 'react';

/** Stroke icons (the design uses ‹ › ＋; these are the same shapes as inline SVG). */
export function Icon({ name, size = 20 }: { name: 'prev' | 'next' | 'plus'; size?: number }) {
  const d = { prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14' }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === 'plus' ? 2.2 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Pager({ prevLabel, nextLabel, onPrev, onNext }: {
  prevLabel: string; nextLabel: string; onPrev: () => void; onNext: () => void;
}) {
  return (
    <div className="pager">
      <button type="button" className="round-btn" aria-label={prevLabel} onClick={onPrev}><Icon name="prev" /></button>
      <button type="button" className="round-btn" aria-label={nextLabel} onClick={onNext}><Icon name="next" /></button>
    </div>
  );
}

export type Tab = 'calendar' | 'memo' | 'graph' | 'settings';

const TABS: { id: Tab; label: string; ready: boolean }[] = [
  { id: 'calendar', label: 'カレンダー', ready: true },
  { id: 'memo', label: 'メモ', ready: true },
  { id: 'graph', label: 'グラフ', ready: true },
  { id: 'settings', label: '設定', ready: true },
];

export function TabBar({ current, onSelect }: { current: Tab; onSelect: (t: Tab) => void }) {
  return (
    <nav className="tabbar" aria-label="メイン">
      {TABS.map((t) => (
        <button key={t.id} type="button" disabled={!t.ready} title={t.ready ? undefined : '準備中'}
          aria-current={current === t.id ? 'page' : undefined} onClick={() => onSelect(t.id)}>
          {t.label}
        </button>
      ))}
    </nav>
  );
}

/** Bottom sheet used to edit a section of the day record. */
export function Sheet({ title, onCancel, onSave, children }: {
  title: string; onCancel: () => void; onSave: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('input, textarea')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="sheet-backdrop" onClick={onCancel}>
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label={title}
        onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <button type="button" className="text-btn" onClick={onCancel}>キャンセル</button>
          <h2>{title}</h2>
          <button type="button" className="text-btn strong" onClick={onSave}>保存</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, h) => pad2(h));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad2(i * 5));

/** Current time as "HH:MM", rounded down to 5 minutes. */
export function nowTime(): string {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(Math.floor(d.getMinutes() / 5) * 5)}`;
}

/**
 * Time picker made of two selects (hour / minute in 5-minute steps), so the
 * time is chosen rather than typed; iPhone shows them as wheels.
 * `value` is "HH:MM" or "" (not set).
 */
export function TimeSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [h, m] = value ? value.split(':') : ['', ''];
  // Keep a minute that is not on the 5-minute grid (e.g. from an imported file).
  const minutes = m && !MINUTES.includes(m) ? [...MINUTES, m].sort() : MINUTES;
  const setH = (nh: string) => onChange(nh ? `${nh}:${m || '00'}` : '');
  const setM = (nm: string) => onChange(nm ? `${h || pad2(new Date().getHours())}:${nm}` : '');
  return (
    <fieldset className="time-select">
      <legend>{label}</legend>
      <div className="time-select-row">
        <select aria-label={`${label}（時）`} value={h} onChange={(e) => setH(e.target.value)}>
          <option value="">--</option>
          {HOURS.map((x) => <option key={x} value={x}>{Number(x)}</option>)}
        </select>
        <span aria-hidden="true">時</span>
        <select aria-label={`${label}（分）`} value={m} onChange={(e) => setM(e.target.value)}>
          <option value="">--</option>
          {minutes.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
        <span aria-hidden="true">分</span>
        <button type="button" className="chip-btn small" onClick={() => onChange(nowTime())}>今</button>
        {value && <button type="button" className="text-btn" onClick={() => onChange('')}>クリア</button>}
      </div>
    </fieldset>
  );
}
