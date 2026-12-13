import { ACCENTS } from '../lib/types';

export function SettingsScreen({ accent, onAccent }: { accent: string; onAccent: (c: string) => void }) {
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
        <p className="hint">記録はこの端末のブラウザ（localStorage）にだけ保存されます。</p>
      </main>
    </div>
  );
}
