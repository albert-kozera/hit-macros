import { useI18n } from '../i18n';
import type { Measurement } from '../types';

interface Props {
  rows: Measurement[];
  field: 'weight' | 'waist';
  /** Translation key of the chart title, e.g. "chart.weight". */
  titleKey: string;
  unit: string;
}

const COLORS = ['var(--c-person-1)', 'var(--c-person-2)'];
const W = 640;
const H = 220;
const PAD = { top: 16, right: 16, bottom: 28, left: 44 };

/** Line chart as inline SVG. A missing measurement is not zero: the line joins measured points only. */
export default function MeasurementChart({ rows, field, titleKey, unit }: Props) {
  const { t } = useI18n();
  const label = t(titleKey);
  const personIds = [...new Set(rows.map((r) => r.personId))];
  const series = personIds.map((personId) => {
    const own = rows.filter((r) => r.personId === personId && r[field] !== null);
    return {
      personId,
      name: own[0]?.personName ?? '',
      points: own.sort((a, b) => a.week - b.week).map((r) => ({ week: r.week, value: r[field] as number })),
    };
  });

  const all = series.flatMap((s) => s.points);
  if (all.length === 0) {
    return (
      <section className="card">
        <h3>{label}</h3>
        <p className="muted">{t('measure.noData')}</p>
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

  // Grid lines sit on the real extreme values, not on rounded ones.
  const gridValues = minV === maxV ? [minV] : [minV, maxV];

  return (
    <section className="card">
      <div className="chart-head">
        <h3>{label}</h3>
        <div className="legend">
          {series.map((s, i) => (
            <span key={s.personId}>
              <i style={{ background: COLORS[i % COLORS.length] }} /> {s.name}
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
        <text x={PAD.left} y={H - 6} className="axis">{t('chart.weekAxis', { week: minW })}</text>
        <text x={W - PAD.right} y={H - 6} className="axis" textAnchor="end">{t('chart.weekAxis', { week: maxW })}</text>
        {series.map((s, i) =>
          s.points.length > 1 ? (
            <polyline
              key={`line-${s.personId}`}
              className="line"
              style={{ stroke: COLORS[i % COLORS.length] }}
              points={s.points.map((pt) => `${x(pt.week)},${y(pt.value)}`).join(' ')}
            />
          ) : null,
        )}
        {series.flatMap((s, i) =>
          s.points.map((pt) => (
            <circle key={`${s.personId}-${pt.week}`} cx={x(pt.week)} cy={y(pt.value)} r={4} style={{ fill: COLORS[i % COLORS.length] }}>
              <title>{t('chart.tooltip', { name: s.name, week: pt.week, value: pt.value, unit })}</title>
            </circle>
          )),
        )}
      </svg>
    </section>
  );
}
