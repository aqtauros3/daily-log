import { useState } from 'react';
import { SeriesChart, type Point } from '../components/SeriesChart';
import { addDays } from '../lib/date';
import { itchLevel } from '../lib/itch';
import type { DayRecord, ItchSlot, Records } from '../lib/types';
import { ITCH_SLOTS, ITCH_SLOT_LABEL } from '../lib/types';

const RANGES = [14, 30, 90] as const;

interface Props { records: Records; endKey: string }

export function GraphScreen({ records, endKey }: Props) {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [itchSlot, setItchSlot] = useState<ItchSlot | 'max'>('max');

  const series = (get: (r: DayRecord) => number | undefined): Point[] =>
    Array.from({ length: days }, (_, i) => {
      const key = addDays(endKey, i - days + 1);
      const r = records[key];
      return { key, value: r ? get(r) : undefined };
    });

  const workoutTotal = (r: DayRecord) => {
    const vs = Object.values(r.workout ?? {}).filter((v): v is number => v != null);
    return vs.length ? vs.reduce((a, b) => a + b, 0) : undefined;
  };

  const workout = series(workoutTotal);
  // A round upper bound (multiple of 20) so the axis reads 0 / half / max.
  const workoutMax = Math.max(20, Math.ceil(Math.max(...workout.map((p) => p.value ?? 0)) / 20) * 20);

  return (
    <div className="screen">
      <header className="screen-header ruled">
        <h1 className="month-title">グラフ</h1>
      </header>
      <div className="filter-row" role="group" aria-label="期間">
        {RANGES.map((n) => (
          <button key={n} type="button" className="chip-btn" aria-pressed={days === n} onClick={() => setDays(n)}>{n}日</button>
        ))}
      </div>
      <main className="list-body charts">
        <SeriesChart title="体重" kind="line" data={series((r) => r.weight)} format={(v) => `${v.toFixed(1)} kg`} axisFormat={(v) => v.toFixed(1)} />
        <div className="chart-group">
          <SeriesChart title={`目の周りの痒み（${itchSlot === 'max' ? '1日の最大' : ITCH_SLOT_LABEL[itchSlot]}）`} kind="bar"
            data={series((r) => itchLevel(r.itch, itchSlot))}
            domain={[0, 3]} ticks={[0, 1, 2, 3]} format={(v) => `${v} / 3`} />
          <div className="chart-filter" role="group" aria-label="痒みの時間帯">
            {(['max', ...ITCH_SLOTS.map((x) => x.key)] as const).map((k) => (
              <button key={k} type="button" className="chip-btn small" aria-pressed={itchSlot === k} onClick={() => setItchSlot(k)}>
                {k === 'max' ? '最大' : ITCH_SLOT_LABEL[k]}
              </button>
            ))}
          </div>
        </div>
        <SeriesChart title="筋トレ合計回数" kind="bar" data={workout}
          domain={[0, workoutMax]} ticks={[0, workoutMax / 2, workoutMax]} format={(v) => `${Math.round(v)} 回`} />
      </main>
    </div>
  );
}
