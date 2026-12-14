import { useRef, useState, type ChangeEvent } from 'react';
import { BackupError, exportBackup, lastExportAt, mergeRecords, parseBackup, type BackupFile } from '../lib/backup';
import { ACCENTS, type Records } from '../lib/types';

interface Props {
  accent: string;
  onAccent: (c: string) => void;
  records: Records;
  onReplaceRecords: (r: Records) => void;
}

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('ja-JP', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'まだありません';

export function SettingsScreen({ accent, onAccent, records, onReplaceRecords }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [last, setLast] = useState(lastExportAt);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const dayCount = Object.keys(records).length;

  const onExport = async () => {
    setMessage(null);
    try {
      if (await exportBackup(records, accent)) {
        setLast(lastExportAt());
        setMessage({ kind: 'ok', text: `${dayCount}日分を書き出しました。` });
      }
    } catch {
      setMessage({ kind: 'error', text: '書き出しに失敗しました。' });
    }
  };

  const onPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMessage(null);
    try {
      setPending(parseBackup(await file.text()));
    } catch (err) {
      setMessage({ kind: 'error', text: err instanceof BackupError ? err.message : '読み込みに失敗しました。' });
    }
  };

  const apply = (mode: 'merge' | 'replace') => {
    if (!pending) return;
    if (mode === 'replace' && !confirm('今この端末にある記録をすべて消して、ファイルの内容に置き換えます。よろしいですか？')) return;
    onReplaceRecords(mode === 'merge' ? mergeRecords(records, pending.records) : pending.records);
    setMessage({ kind: 'ok', text: `${Object.keys(pending.records).length}日分を読み込みました。` });
    setPending(null);
  };

  return (
    <div className="screen">
      <header className="screen-header ruled">
        <h1 className="month-title">設定</h1>
      </header>
      <main className="settings">
        <section>
          <h2 className="form-title">アクセント色</h2>
          <div className="swatches">
            {ACCENTS.map((a) => (
              <button key={a.value} type="button" className="swatch" aria-pressed={accent === a.value} onClick={() => onAccent(a.value)}>
                <span className="c" style={{ background: a.value }} />
                {a.name}
              </button>
            ))}
          </div>
        </section>

        <section className="backup">
          <h2 className="form-title">バックアップ</h2>
          <p className="hint" style={{ marginTop: 0 }}>
            記録はこの端末のブラウザにだけ保存されています。機種変更やデータ消去に備えて、ときどき書き出してください。
            書き出したファイルはこの端末の中に保存され、どこにも送信されません。
          </p>
          <div className="backup-meta">
            <span>記録 <b>{dayCount}</b>日分</span>
            <span>最後の書き出し <b>{fmt(last)}</b></span>
          </div>
          <div className="backup-actions">
            <button type="button" className="primary-btn" onClick={onExport} disabled={dayCount === 0}>JSON に書き出す</button>
            <button type="button" className="secondary-btn" onClick={() => fileRef.current?.click()}>ファイルから読み込む</button>
            <input ref={fileRef} type="file" accept="application/json,.json" onChange={onPick} hidden />
          </div>

          {pending && (
            <div className="backup-confirm" role="group" aria-label="読み込み方法">
              <p>
                <b>{Object.keys(pending.records).length}日分</b>の記録があります
                {pending.exportedAt && <>（{fmt(pending.exportedAt)} 書き出し）</>}。どう読み込みますか？
              </p>
              <button type="button" className="primary-btn" onClick={() => apply('merge')}>今の記録に追加</button>
              <button type="button" className="secondary-btn" onClick={() => apply('replace')}>置き換える</button>
              <button type="button" className="text-btn" onClick={() => setPending(null)}>やめる</button>
              <p className="hint">「追加」では、同じ日の同じ項目はファイルの内容で上書きされ、メモは両方残ります。</p>
            </div>
          )}

          {message && <p className={`backup-msg ${message.kind}`} role="status">{message.text}</p>}
        </section>
      </main>
    </div>
  );
}
