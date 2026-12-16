import { useState } from 'react';
import { addDays, shortDate } from '../lib/date';
import { defaultSlot } from '../lib/itch';
import type { ItchDay, ItchLevel, ItchRecord, ItchSlot, Records, SkinState } from '../lib/types';
import { ITCH_LEVEL_LABELS, ITCH_SLOTS, ITCH_SLOT_LABEL, SKIN_STATES } from '../lib/types';

interface Props {
  dateKey: string;
  records: Records;
  /** Slot to show first; omitted → by the clock (today) or the first empty slot. */
  initialSlot?: ItchSlot;
  isToday: boolean;
  onCancel: () => void;
  onSave: (itch: ItchDay | undefined) => void;
}

/** A slot being edited. `level: null` = nothing recorded for that slot. */
interface Draft { level: ItchLevel | null; skin: SkinState[]; comment: string }
type Drafts = Record<ItchSlot, Draft>;

const EMPTY: Draft = { level: null, skin: [], comment: '' };
const toDraft = (r?: ItchRecord): Draft => (r ? { ...r, skin: [...r.skin] } : EMPTY);

function toItchDay(drafts: Drafts, unspecified: ItchRecord | undefined): ItchDay | undefined {
  const out: ItchDay = {};
  for (const { key } of ITCH_SLOTS) {
    const d = drafts[key];
    if (d.level != null) out[key] = { level: d.level, skin: d.skin, comment: d.comment.trim() };
  }
  if (unspecified) out.unspecified = unspecified;
  return Object.keys(out).length ? out : undefined;
}

export function ItchScreen({ dateKey, records, initialSlot, isToday, onCancel, onSave }: Props) {
  const saved = records[dateKey]?.itch;
  const [slot, setSlot] = useState<ItchSlot>(initialSlot ?? defaultSlot(saved, isToday));
  const [drafts, setDrafts] = useState<Drafts>({
    morning: toDraft(saved?.morning), noon: toDraft(saved?.noon), night: toDraft(saved?.night),
  });
  const [unspecified, setUnspecified] = useState<ItchRecord | undefined>(saved?.unspecified);

  const d = drafts[slot];
  const set = (patch: Partial<Draft>) => setDrafts((p) => ({ ...p, [slot]: { ...p[slot], ...patch } }));
  const result = toItchDay(drafts, unspecified);
  const dirty = JSON.stringify(result ?? null) !== JSON.stringify(toItchDay(
    { morning: toDraft(saved?.morning), noon: toDraft(saved?.noon), night: toDraft(saved?.night) }, saved?.unspecified) ?? null);

  const prev = records[addDays(dateKey, -1)]?.itch?.[slot];
  const history = Array.from({ length: 14 }, (_, i) => {
    const key = addDays(dateKey, i - 13);
    return key === dateKey ? d.level ?? undefined : records[key]?.itch?.[slot]?.level;
  });

  const toggle = (name: SkinState) => {
    if (name === '問題なし') { set({ skin: d.skin.includes(name) ? [] : ['問題なし'] }); return; }
    const rest = d.skin.filter((s) => s !== '問題なし');
    set({ skin: rest.includes(name) ? rest.filter((s) => s !== name) : [...rest, name] });
  };

  const moveLegacy = (to: ItchSlot) => {
    if (!unspecified) return;
    if (drafts[to].level != null && !confirm(`${ITCH_SLOT_LABEL[to]}にはすでに記録があります。時間帯なしの記録で置き換えますか？`)) return;
    setDrafts((p) => ({ ...p, [to]: toDraft(unspecified) }));
    setUnspecified(undefined);
    setSlot(to);
  };

  const cancel = () => {
    if (dirty && !confirm('保存していない変更があります。破棄して戻りますか？')) return;
    onCancel();
  };

  return (
    <div className="screen">
      <header className="form-header">
        <button type="button" className="text-btn" onClick={cancel}>キャンセル</button>
        <h1>目の周り · {shortDate(dateKey)}</h1>
        <button type="button" className="text-btn strong" onClick={() => onSave(result)}>保存</button>
      </header>

      <main className="form-body">
        <div className="slot-tabs" role="group" aria-label="時間帯">
          {ITCH_SLOTS.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={slot === key} onClick={() => setSlot(key)}
              aria-label={`${label}${drafts[key].level != null ? '（記録あり）' : ''}`}>
              {label}
              {drafts[key].level != null && <span className="mark" aria-hidden="true" />}
            </button>
          ))}
        </div>

        {unspecified && (
          <div className="legacy-note">
            <p>
              時間帯を分ける前の記録があります：<b>{unspecified.level}</b> / 3 {ITCH_LEVEL_LABELS[unspecified.level]}
              {unspecified.skin.length > 0 && `（${unspecified.skin.join('・')}）`}。どの時間帯の記録ですか？
            </p>
            {ITCH_SLOTS.map(({ key, label }) => (
              <button key={key} type="button" className="chip-btn" onClick={() => moveLegacy(key)}>{label}に移す</button>
            ))}
          </div>
        )}

        <section>
          <h2 className="form-title">{ITCH_SLOT_LABEL[slot]}の痒みの程度</h2>
          <div className="level-grid">
            {ITCH_LEVEL_LABELS.map((label, n) => (
              <button key={n} type="button" className="level-btn" aria-pressed={d.level === n} onClick={() => set({ level: n as ItchLevel })}>
                <span className="n">{n}</span>
                <span className="l">{label}</span>
              </button>
            ))}
          </div>
          <div className="hint">前日の{ITCH_SLOT_LABEL[slot]}：{prev ? `${prev.level} ${ITCH_LEVEL_LABELS[prev.level]}` : '記録なし'}</div>
        </section>

        <section>
          <h2 className="form-title">肌の状態<span className="sub">複数選択</span></h2>
          <div className="skin-grid">
            {SKIN_STATES.map((name) => {
              const on = d.skin.includes(name);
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
          <textarea id="itch-comment" className="textarea" rows={3} value={d.comment}
            onChange={(e) => set({ comment: e.target.value })} placeholder="他の部位の症状や、気づいたことなど" />
        </section>

        {d.level != null && (
          <button type="button" className="secondary-btn clear-btn"
            onClick={() => setDrafts((p) => ({ ...p, [slot]: EMPTY }))}>
            {ITCH_SLOT_LABEL[slot]}の記録を消す
          </button>
        )}

        <section style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
          <div>直近14日（{ITCH_SLOT_LABEL[slot]}）</div>
          <div className="bars" role="img"
            aria-label={`直近14日の${ITCH_SLOT_LABEL[slot]}の程度 ${history.map((h) => h ?? '記録なし').join(' ')}`}>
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
