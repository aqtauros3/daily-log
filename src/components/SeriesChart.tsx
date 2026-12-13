import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { shortDate } from '../lib/date';

export interface Point { key: string; value: number | undefined }

interface Props {
  title: string;
  kind: 'line' | 'bar';
  data: Point[];
  /** Fixed y-domain; for line charts omit to fit the data with padding. */
  domain?: [number, number];
  ticks?: number[];
  format: (v: number) => string;
  /** Axis tick label; defaults to the bare number. */
  axisFormat?: (v: number) => string;
}

const W = 342;
const H = 140;
const PAD = { top: 10, right: 8, bottom: 20, left: 32 };

/**
 * One single-series chart (one y-axis), drawn in the accent colour.
 * Hover / arrow keys move a crosshair with a tooltip; a table view follows the plot.
 */
export function SeriesChart({ title, kind, data, domain, ticks, format, axisFormat = (v) => String(v) }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const titleId = useId();
  const values = data.map((d) => d.value).filter((v): v is number => v != null);

  if (values.length === 0) {
    return (
      <figure className="chart">
        <figcaption className="chart-title">{title}</figcaption>
        <p className="empty chart-empty">この期間の記録はありません</p>
      </figure>
    );
  }

  let [lo, hi] = domain ?? [Math.min(...values), Math.max(...values)];
  if (!domain) { const pad = Math.max((hi - lo) * 0.2, 0.5); lo = Math.floor((lo - pad) * 2) / 2; hi = Math.ceil((hi + pad) * 2) / 2; }
  const yTicks = ticks ?? [lo, (lo + hi) / 2, hi];

  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const step = iw / data.length;
  const x = (i: number) => PAD.left + step * (i + 0.5);
  const y = (v: number) => PAD.top + ih - ((v - lo) / (hi - lo)) * ih;

  // Line path that breaks across missing days.
  let path = '';
  let pen = false;
  data.forEach((d, i) => {
    if (d.value == null) { pen = false; return; }
    path += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`;
    pen = true;
  });
  const lastIdx = data.map((d) => d.value != null).lastIndexOf(true);
  const labelEvery = Math.ceil(data.length / 5);

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setActive(Math.min(data.length - 1, Math.max(0, Math.floor((px - PAD.left) / step))));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const cur = active ?? lastIdx;
    setActive(Math.min(data.length - 1, Math.max(0, cur + (e.key === 'ArrowRight' ? 1 : -1))));
  };

  const a = active != null ? data[active] : null;
  const barW = Math.max(2, Math.min(14, step - 2));

  return (
    <figure className="chart">
      <figcaption id={titleId} className="chart-title">
        {title}
        <span className="chart-latest">{a ? `${shortDate(a.key)}　${a.value != null ? format(a.value) : '記録なし'}` : `最新 ${format(data[lastIdx].value!)}`}</span>
      </figcaption>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={titleId}
        tabIndex={0} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setActive(null)}
        onKeyDown={onKey} onBlur={() => setActive(null)} style={{ touchAction: 'pan-y', display: 'block' }}>
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="grid" />
            <text x={PAD.left - 6} y={y(t)} className="axis" textAnchor="end" dominantBaseline="middle">{axisFormat(t)}</text>
          </g>
        ))}
        {data.map((d, i) => (i % labelEvery === 0 || i === data.length - 1) && (data.length - 1 - i >= labelEvery / 2 || i === data.length - 1) ? (
          <text key={d.key} x={x(i)} y={H - 4} className="axis" textAnchor="middle">{shortDate(d.key)}</text>
        ) : null)}

        {kind === 'line' && <path d={path} className="series-line" />}
        {kind === 'line' && data.map((d, i) => d.value != null && (i === lastIdx || data[i - 1]?.value == null) && (data[i + 1]?.value == null || i === lastIdx) ? (
          <circle key={d.key} cx={x(i)} cy={y(d.value)} r={i === lastIdx ? 4 : 2.5} className="series-dot" />
        ) : null)}
        {kind === 'bar' && data.map((d, i) => {
          if (d.value == null) return null;
          const top = y(Math.max(d.value, lo + (hi - lo) * 0.015));
          const r = Math.min(4, barW / 2, (y(lo) - top) / 2);
          const x0 = x(i) - barW / 2;
          const yb = y(lo);
          return (
            <path key={d.key} className={`series-bar${active === i ? ' on' : ''}`}
              d={`M${x0},${yb}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x0 + barW - r}Q${x0 + barW},${top} ${x0 + barW},${top + r}V${yb}Z`} />
          );
        })}

        {a && active != null && (
          <g pointerEvents="none">
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + ih} className="crosshair" />
            {kind === 'line' && a.value != null && <circle cx={x(active)} cy={y(a.value)} r={5} className="series-dot ring" />}
          </g>
        )}
      </svg>
      <details className="chart-table">
        <summary>表で見る</summary>
        <table>
          <thead><tr><th scope="col">日付</th><th scope="col">{title}</th></tr></thead>
          <tbody>
            {data.filter((d) => d.value != null).map((d) => (
              <tr key={d.key}><td>{shortDate(d.key)}</td><td>{format(d.value!)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
