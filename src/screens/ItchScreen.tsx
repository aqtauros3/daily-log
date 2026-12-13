import { useState } from 'react';
import { addDays, shortDate } from '../lib/date';
import type { ItchLevel, ItchRecord, Records, SkinState } from '../lib/types';
import { ITCH_LEVEL_LABELS, SKIN_STATES } from '../lib/types';

interface Props {
  dateKey: string;
  records: Records;
  onCancel: () => void;
  onSave: (itch: ItchRecord) => void;
}

export function ItchScreen({ dateKey, records, onCancel, onSave }: Props) {
  const initial = records[dateKey]?.itch;
  const [level, setLevel] = useState<ItchLevel>(initial?.level ?? 0);
  const [skin, setSkin] = useState<SkinState[]>(initial?.skin ?? []);
  const [comment, setComment] = useState(initial?.comment ?? '');

  const prev = records[addDays(dateKey, -1)]?.itch;
  const history = Array.from({ length: 14 }, (_, i) => {
    const key = addDays(dateKey, i - 13);
    return key === dateKey ? level : records[key]?.itch?.level;
  });

  const toggle = (name: SkinState) => {
    if (name === '問題なし') {
      setSkin(skin.includes(name) ? [] : ['問題なし']);
      return;
    }
    const rest = skin.filter((s) => s !== '問題なし');
    setSkin(rest.includes(name) ? rest.filter((s) => s !== name) : [...rest, name]);
  };

  return (
    <div className="screen">
      <header className="form-header">
        <button type="button" className="text-btn" onClick={onCancel}>キャンセル</button>
        <h1>目の周り · {shortDate(dateKey)}</h1>
        <button type="button" className="text-btn strong" onClick={() => onSave({ level, skin, comment: comment.trim() })}>保存</button>
      </header>

      <main className="form-body">
        <section>
          <h2 className="form-title">痒みの程度</h2>
          <div className="level-grid">
            {ITCH_LEVEL_LABELS.map((label, n) => (
              <button key={n} type="button" className="level-btn" aria-pressed={level === n} onClick={() => setLevel(n as ItchLevel)}>
                <span className="n">{n}</span>
                <span className="l">{label}</span>
              </button>
            ))}
          </div>
          <div className="hint">前日：{prev ? `${prev.level} ${ITCH_LEVEL_LABELS[prev.level]}` : '記録なし'}</div>
        </section>

        <section>
          <h2 className="form-title">肌の状態<span className="sub">複数選択</span></h2>
          <div className="skin-grid">
            {SKIN_STATES.map((name) => {
              const on = skin.includes(name);
              return (
                <button key={name} type="button" className="skin-btn" aria-pressed={on} onClick={() => toggle(name)}>
                  {on && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>}
                  {name}
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <label htmlFor="itch-comment" className="form-title" style={{ marginBottom: 8 }}>コメント</label>
          <textarea id="itch-comment" className="textarea" rows={4} value={comment}
            onChange={(e) => setComment(e.target.value)} placeholder="他の部位の症状や、気づいたことなど" />
        </section>

        <section style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
          <div>直近14日</div>
          <div className="bars" role="img"
            aria-label={`直近14日の程度 ${history.map((h) => h ?? '記録なし').join(' ')}`}>
            {history.map((h, i) => (
              <span key={i} className={i === 13 ? 'current' : h == null ? 'none' : undefined}
                style={{ height: h == null ? '3%' : `${Math.max(h / 3, 0.03) * 100}%` }} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
