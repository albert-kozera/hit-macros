import { useI18n } from '../i18n';
import { personColor } from '../palette';
import type { Measurement, PersonDto } from '../types';

interface Props {
  /** All measurements; only the rows of `person` are drawn. */
  rows: Measurement[];
  person: PersonDto;
  field: 'weight' | 'waist';
  /** Translation key of the chart title, e.g. "chart.weight". */
  titleKey: string;
  unit: string;
}

const W = 480;
const H = 260;
const PAD = { top: 16, right: 16, bottom: 28, left: 40 };
/** Above this many units between the extremes, label every 2nd unit instead of every 1st. */
const DENSE_RANGE = 12;

/** Line chart of one person as inline SVG, with its own y scale. A missing measurement is not zero: the line joins measured points only. */
export default function MeasurementChart({ rows, person, field, titleKey, unit }: Props) {
  const { t } = useI18n();
  const label = t(titleKey);
  const color = personColor(person.color);

  const points = rows
    .filter((r) => r.personId === person.id && r[field] !== null)
    .sort((a, b) => a.week - b.week)
    .map((r) => ({ week: r.week, value: r[field] as number }));

  if (points.length === 0) {
    return (
      <section className="card">
        <h3>{label}</h3>
        <p className="muted">{t('meas.chart.noData')}</p>
      </section>
    );
  }

  const weeks = points.map((p) => p.week);
  const values = points.map((p) => p.value);
  const minW = Math.min(...weeks);
  const maxW = Math.max(...weeks);

  // Y axis in whole units: the range is rounded outward, and every tick gets a line and a label.
  const lo = Math.floor(Math.min(...values));
  let hi = Math.ceil(Math.max(...values));
  if (hi === lo) hi += 1;
  const step = hi - lo > DENSE_RANGE ? 2 : 1;
  if ((hi - lo) % step !== 0) hi += step - ((hi - lo) % step);
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (week: number) => PAD.left + (maxW === minW ? plotW / 2 : ((week - minW) / (maxW - minW)) * plotW);
  const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * plotH;

  return (
    <section className="card meas-chart">
      <div className="chart-head">
        <h3>{label}</h3>
        <div className="legend">
          <span>
            <i style={{ background: color }} /> {person.displayName}
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="chart">
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="grid" />
            <text x={PAD.left - 6} y={y(v) + 4} className="axis" textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 6} className="axis">{t('chart.weekAxis', { week: minW })}</text>
        <text x={W - PAD.right} y={H - 6} className="axis" textAnchor="end">{t('chart.weekAxis', { week: maxW })}</text>
        {points.length > 1 && (
          <polyline
            className="line"
            style={{ stroke: color }}
            points={points.map((pt) => `${x(pt.week)},${y(pt.value)}`).join(' ')}
          />
        )}
        {points.map((pt) => (
          <circle key={pt.week} cx={x(pt.week)} cy={y(pt.value)} r={4} style={{ fill: color }}>
            <title>{t('chart.tooltip', { name: person.displayName, week: pt.week, value: pt.value, unit })}</title>
          </circle>
        ))}
      </svg>
    </section>
  );
}
