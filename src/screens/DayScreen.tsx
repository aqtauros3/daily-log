import { useState } from 'react';
import { Icon, nowTime, Pager, Sheet, TimeSelect } from '../components/ui';
import { addDays, fromKey, kanjiDay, todayKey, wafuMonth, weekday } from '../lib/date';
import { itchEntries } from '../lib/itch';
import type { DayRecord, ItchSlot, MealKey, Memo, Workout } from '../lib/types';
import { ITCH_LEVEL_LABELS, ITCH_SLOT_LABEL, MEALS } from '../lib/types';

type Editor = 'basic' | 'workout' | 'meals' | 'diary' | 'memo' | null;

interface Props {
  dateKey: string;
  record: DayRecord;
  onChangeDate: (key: string) => void;
  onUpdate: (patch: Partial<DayRecord>) => void;
  onOpenItch: (slot?: ItchSlot) => void;
}

/** "07:30" → "7:30" */
const fmtTime = (t: string) => t.replace(/^0(\d)/, '$1');
const num = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? undefined : Number(s));

export function DayScreen({ dateKey, record: r, onChangeDate, onUpdate, onOpenItch }: Props) {
  const [editor, setEditor] = useState<Editor>(null);
  const d = fromKey(dateKey);
  const close = () => setEditor(null);

  return (
    <div className="screen">
      <header className="screen-header ruled">
        <div>
          <div className="eyebrow">{d.getFullYear()} · {wafuMonth(d.getMonth())}</div>
          <h1 className="day-title">{kanjiDay(d.getDate())}<span className="wd">{weekday(dateKey)}</span></h1>
        </div>
        <Pager prevLabel="前の日" nextLabel="次の日"
          onPrev={() => onChangeDate(addDays(dateKey, -1))} onNext={() => onChangeDate(addDays(dateKey, 1))} />
      </header>

      <main className="day-body">
        <section className="stat-grid" aria-label="基本">
          <button type="button" className="card" onClick={() => setEditor('basic')}>
            <div className="card-label">体重</div>
            {r.weight != null
              ? <>
                <div className="card-value">{r.weight.toFixed(1)}<small>kg</small></div>
                {r.weightTime && <div className="card-sub">{fmtTime(r.weightTime)} 計測</div>}
              </>
              : <div className="card-value empty">—</div>}
          </button>
          <button type="button" className="card" onClick={() => setEditor('basic')}>
            <div className="card-label">体調メモ</div>
            <div className={`card-text${r.condition ? '' : ' empty'}`}>{r.condition || '未記入'}</div>
          </button>
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">目の周りの痒み</h2>
            <button type="button" className="link-btn" onClick={() => onOpenItch()}>記録する ›</button>
          </div>
          {itchEntries(r.itch).length === 0
            ? <button type="button" className="itch-empty" onClick={() => onOpenItch()}>未記入（朝・昼・晩それぞれ記録できます）</button>
            : (
              <div className="itch-rows">
                {itchEntries(r.itch).map(([slot, rec]) => (
                  <button key={slot} type="button" className="itch-row"
                    onClick={() => onOpenItch(slot === 'unspecified' ? undefined : slot)}>
                    <span className={`slot${slot === 'unspecified' ? ' wide' : ''}`}>{ITCH_SLOT_LABEL[slot]}</span>
                    <span className="lvl"><b>{rec.level}</b> / 3 {ITCH_LEVEL_LABELS[rec.level]}</span>
                    <span className="skin">{rec.skin.filter((x) => x !== '問題なし').join('・') || (rec.skin.includes('問題なし') ? '問題なし' : '')}</span>
                    {rec.comment && <span className="comment">{rec.comment}</span>}
                  </button>
                ))}
              </div>
            )}
        </section>

        <button type="button" className="section-btn" onClick={() => setEditor('workout')}>
          <h2 className="section-title">筋トレ<span className="sub">今日の合計</span></h2>
          <div className="reps">
            <div>腕立て<br /><b>{r.workout?.pushups ?? '—'}</b></div>
            <div>腹筋<br /><b>{r.workout?.situps ?? '—'}</b></div>
            <div>スクワット<br /><b>{r.workout?.squats ?? '—'}</b></div>
          </div>
        </button>

        <button type="button" className="section-btn" onClick={() => setEditor('meals')}>
          <h2 className="section-title" style={{ marginBottom: 4 }}>食べたもの</h2>
          <div className="meals">
            {MEALS.map((m) => (
              <div key={m.key}>
                <span className="muted">{m.label}</span>{'\u3000'}
                {r.meals?.[m.key] || <span className="empty">未記入</span>}
              </div>
            ))}
          </div>
        </button>

        <button type="button" className="section-btn" onClick={() => setEditor('diary')}>
          <h2 className="section-title" style={{ marginBottom: 6 }}>日記</h2>
          <p className={`diary${r.diary ? '' : ' empty'}`}>{r.diary || '未記入'}</p>
        </button>

        <section className="section memo-list">
          <h2 className="section-title" style={{ margin: 0 }}>メモ</h2>
          {r.memos?.length
            ? r.memos.map((m) => (
              <div key={m.id} className="memo-row">
                {m.tag && <span className="tag">{m.tag}</span>}{m.text}
              </div>
            ))
            : <div className="empty" style={{ fontSize: 13 }}>右下の ＋ から追加</div>}
        </section>
      </main>

      <button type="button" className="fab" aria-label="メモを追加" onClick={() => setEditor('memo')}>
        <Icon name="plus" size={26} />
      </button>

      {editor === 'basic' && <BasicEditor r={r} isToday={dateKey === todayKey()} onCancel={close} onSave={(p) => { onUpdate(p); close(); }} />}
      {editor === 'workout' && <WorkoutEditor w={r.workout ?? {}} onCancel={close} onSave={(workout) => { onUpdate({ workout }); close(); }} />}
      {editor === 'meals' && <MealsEditor meals={r.meals ?? {}} onCancel={close} onSave={(meals) => { onUpdate({ meals }); close(); }} />}
      {editor === 'diary' && <DiaryEditor text={r.diary ?? ''} onCancel={close} onSave={(diary) => { onUpdate({ diary: diary || undefined }); close(); }} />}
      {editor === 'memo' && <MemoEditor onCancel={close} onSave={(m) => { onUpdate({ memos: [...(r.memos ?? []), m] }); close(); }} />}
    </div>
  );
}

function BasicEditor({ r, isToday, onCancel, onSave }: { r: DayRecord; isToday: boolean; onCancel: () => void; onSave: (p: Partial<DayRecord>) => void }) {
  const [weight, setWeight] = useState(r.weight?.toString() ?? '');
  // Today's new entry starts at the current time; past days start unset.
  const [time, setTime] = useState(r.weightTime ?? (isToday && r.weight == null ? nowTime() : ''));
  const [condition, setCondition] = useState(r.condition ?? '');
  const save = () => {
    const w = num(weight);
    onSave({ weight: w, weightTime: w != null && time ? time : undefined, condition: condition.trim() || undefined });
  };
  return (
    <Sheet title="体重・体調" onCancel={onCancel} onSave={save}>
      <label className="field">体重（kg）
        <input className="input" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="62.4" />
      </label>
      <TimeSelect label="計測した時刻" value={time} onChange={setTime} />
      <label className="field">体調メモ
        <textarea className="textarea" rows={3} value={condition} onChange={(e) => setCondition(e.target.value)} />
      </label>
    </Sheet>
  );
}

function WorkoutEditor({ w, onCancel, onSave }: { w: Workout; onCancel: () => void; onSave: (w: Workout) => void }) {
  const [v, setV] = useState({ pushups: w.pushups?.toString() ?? '', situps: w.situps?.toString() ?? '', squats: w.squats?.toString() ?? '' });
  const fields = [['pushups', '腕立て'], ['situps', '腹筋'], ['squats', 'スクワット']] as const;
  return (
    <Sheet title="筋トレ" onCancel={onCancel}
      onSave={() => onSave({ pushups: num(v.pushups), situps: num(v.situps), squats: num(v.squats) })}>
      <div className="field-row">
        {fields.map(([k, label]) => (
          <label key={k} className="field">{label}
            <input className="input" inputMode="numeric" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </label>
        ))}
      </div>
    </Sheet>
  );
}

function MealsEditor({ meals, onCancel, onSave }: { meals: Partial<Record<MealKey, string>>; onCancel: () => void; onSave: (m: Partial<Record<MealKey, string>>) => void }) {
  const [v, setV] = useState(meals);
  return (
    <Sheet title="食べたもの" onCancel={onCancel}
      onSave={() => onSave(Object.fromEntries(Object.entries(v).map(([k, s]) => [k, s?.trim() || undefined])))}>
      {MEALS.map((m) => (
        <label key={m.key} className="field">{m.label}
          <input className="input" value={v[m.key] ?? ''} onChange={(e) => setV({ ...v, [m.key]: e.target.value })} />
        </label>
      ))}
    </Sheet>
  );
}

function DiaryEditor({ text, onCancel, onSave }: { text: string; onCancel: () => void; onSave: (t: string) => void }) {
  const [v, setV] = useState(text);
  return (
    <Sheet title="日記" onCancel={onCancel} onSave={() => onSave(v.trim())}>
      <label className="visually-hidden" htmlFor="diary">日記</label>
      <textarea id="diary" className="textarea serif" rows={8} value={v} onChange={(e) => setV(e.target.value)} />
    </Sheet>
  );
}

function MemoEditor({ onCancel, onSave }: { onCancel: () => void; onSave: (m: Memo) => void }) {
  const [tag, setTag] = useState('');
  const [text, setText] = useState('');
  return (
    <Sheet title="メモを追加" onCancel={onCancel}
      onSave={() => { if (text.trim()) onSave({ id: crypto.randomUUID(), tag: tag.trim(), text: text.trim() }); else onCancel(); }}>
      <label className="field">タグ
        <input className="input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="読書" />
      </label>
      <label className="field">内容
        <textarea className="textarea" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
    </Sheet>
  );
}
