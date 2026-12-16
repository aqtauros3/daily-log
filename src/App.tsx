import { useState } from 'react';
import { TabBar, type Tab } from './components/ui';
import { fromKey, todayKey } from './lib/date';
import { useAccent, useRecords } from './lib/store';
import type { ItchSlot } from './lib/types';
import { SAMPLE_RECORDS } from './lib/sample';
import { CalendarScreen } from './screens/CalendarScreen';
import { DayScreen } from './screens/DayScreen';
import { GraphScreen } from './screens/GraphScreen';
import { ItchScreen } from './screens/ItchScreen';
import { MemoScreen } from './screens/MemoScreen';
import { SettingsScreen } from './screens/SettingsScreen';

type View = { name: 'day' | 'calendar' | 'itch' | 'memo' | 'graph' | 'settings' };

const params = new URLSearchParams(location.search);
// Sample data is a development aid only; it is compiled out of production builds.
const useSample = import.meta.env.DEV && params.has('sample');

export default function App() {
  const store = useRecords();
  // ?sample=1 shows the design's example data in memory without touching saved records.
  const [sample, setSample] = useState(import.meta.env.DEV ? SAMPLE_RECORDS : {});
  const records = useSample ? sample : store.records;
  const update = useSample
    ? (key: string, patch: object) => setSample((p) => ({ ...p, [key]: { ...p[key], ...patch } }))
    : store.update;

  const [accent, setAccent] = useAccent();
  const [dateKey, setDateKey] = useState(() => params.get('date') ?? (useSample ? '2026-12-03' : todayKey()));
  const [itchSlot, setItchSlot] = useState<ItchSlot | undefined>();
  const [view, setView] = useState<View>({ name: (params.get('view') as View['name']) ?? 'day' });
  const [month, setMonth] = useState(() => {
    const d = fromKey(dateKey);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const goDay = (key: string) => { setDateKey(key); setView({ name: 'day' }); };
  const changeMonth = (delta: number) => {
    const d = new Date(month.year, month.month + delta, 1);
    setMonth({ year: d.getFullYear(), month: d.getMonth() });
  };
  const selectTab = (t: Tab) => {
    if (t === 'calendar') {
      const d = fromKey(dateKey);
      setMonth({ year: d.getFullYear(), month: d.getMonth() });
      setView({ name: 'calendar' });
    } else setView({ name: t });
  };

  const tab: Tab = view.name === 'memo' || view.name === 'graph' || view.name === 'settings' ? view.name : 'calendar';

  return (
    <div className="app">
      {view.name === 'day' && (
        <DayScreen dateKey={dateKey} record={records[dateKey] ?? {}} onChangeDate={setDateKey}
          onUpdate={(p) => update(dateKey, p)} onOpenItch={(slot) => { setItchSlot(slot); setView({ name: 'itch' }); }} />
      )}
      {view.name === 'calendar' && (
        <CalendarScreen month={month} selectedKey={dateKey} records={records}
          onChangeMonth={changeMonth} onSelect={setDateKey} onOpenDay={goDay} />
      )}
      {view.name === 'itch' && (
        <ItchScreen dateKey={dateKey} records={records} initialSlot={itchSlot} isToday={dateKey === todayKey()}
          onCancel={() => setView({ name: 'day' })}
          onSave={(itch) => { update(dateKey, { itch }); setView({ name: 'day' }); }} />
      )}
      {view.name === 'memo' && (
        <MemoScreen records={records} onOpenDay={goDay}
          onDelete={(key, id) => update(key, { memos: records[key]?.memos?.filter((m) => m.id !== id) })} />
      )}
      {view.name === 'graph' && <GraphScreen records={records} endKey={useSample ? '2026-12-03' : todayKey()} />}
      {view.name === 'settings' && (
        <SettingsScreen accent={accent} onAccent={setAccent} records={records}
          onReplaceRecords={useSample ? setSample : store.replaceAll} />
      )}
      {view.name !== 'itch' && <TabBar current={tab} onSelect={selectTab} />}
    </div>
  );
}
