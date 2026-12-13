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
  { id: 'memo', label: 'メモ', ready: false },
  { id: 'graph', label: 'グラフ', ready: false },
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
