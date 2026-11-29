import type { Measurement, Person } from '../types';

interface Props {
  rows: Measurement[];
  field: 'weight' | 'waist';
  label: string;
  unit: string;
}

const COLORS: Record<Person, string> = { Oliwia: 'var(--c-oliwia)', Albert: 'var(--c-albert)' };
const W = 640;
const H = 220;
const PAD = { top: 16, right: 16, bottom: 28, left: 44 };

/** Wykres liniowy inline SVG. Brak pomiaru nie jest zerem: linia idzie po zmierzonych punktach. */
export default function MeasurementChart({ rows, field, label, unit }: Props) {
  const points = (['Oliwia', 'Albert'] as Person[]).map((person) => ({
    person,
    pts: rows
      .filter((r) => r.person === person && r[field] !== null)
      .sort((a, b) => a.week - b.week)
      .map((r) => ({ week: r.week, value: r[field] as number })),
  }));

  const all = points.flatMap((p) => p.pts);
  if (all.length === 0) {
    return (
      <section className="card">
        <h3>{label}</h3>
        <p className="muted">Brak danych. Dodaj pierwszy pomiar.</p>
      </section>
    );
  }

  const weeks = all.map((p) => p.week);
  const values = all.map((p) => p.value);
  const minW = Math.min(...weeks);
  const maxW = Math.max(...weeks);
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const span = maxV - minV || 1;
  const yMin = minV - span * 0.1;
  const yMax = maxV + span * 0.1;

  const x = (week: number) =>
    PAD.left + (maxW === minW ? (W - PAD.left - PAD.right) / 2 : ((week - minW) / (maxW - minW)) * (W - PAD.left - PAD.right));
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.top - PAD.bottom);

  // Siatka na prawdziwych skrajnych wartościach, nie na zaokrąglonych.
  const gridValues = [minV, maxV];

  return (
    <section className="card">
      <div className="chart-head">
        <h3>{label}</h3>
        <div className="legend">
          {points.map((p) => (
            <span key={p.person}>
              <i style={{ background: COLORS[p.person] }} /> {p.person}
            </span>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="chart">
        {gridValues.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="grid" />
            <text x={PAD.left - 8} y={y(v) + 4} className="axis" textAnchor="end">
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 6} className="axis">tydz. {minW}</text>
        <text x={W - PAD.right} y={H - 6} className="axis" textAnchor="end">tydz. {maxW}</text>
        {points.map((p) =>
          p.pts.length > 1 ? (
            <polyline
              key={`line-${p.person}`}
              className="line"
              style={{ stroke: COLORS[p.person] }}
              points={p.pts.map((pt) => `${x(pt.week)},${y(pt.value)}`).join(' ')}
            />
          ) : null,
        )}
        {points.flatMap((p) =>
          p.pts.map((pt) => (
            <circle
              key={`${p.person}-${pt.week}`}
              cx={x(pt.week)}
              cy={y(pt.value)}
              r={4}
              style={{ fill: COLORS[p.person] }}
            >
              <title>{`${p.person}, tydz. ${pt.week}: ${pt.value} ${unit}`}</title>
            </circle>
          )),
        )}
      </svg>
    </section>
  );
}
