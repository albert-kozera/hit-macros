import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { useErrorText, useI18n } from '../i18n';
import MeasurementChart from '../components/MeasurementChart';
import { orderForViewer } from '../order';
import { personColor } from '../palette';
import { MEASURE_FIELDS, type Measurement } from '../types';
import './measurements.css';

type NumField = (typeof MEASURE_FIELDS)[number]['key'];
type Body = Omit<Measurement, 'id' | 'personName'>;
/** Raw text of the inputs, keyed by field name ("week" included). A missing key means empty or default. */
type Texts = Record<string, string>;

/** Table columns; the two biceps values share one cell. */
const GROUPS: { keys: NumField[]; labelKey: string }[] = [
  { keys: ['weight'], labelKey: 'meas.col.weight' },
  { keys: ['waist'], labelKey: 'meas.col.waist' },
  { keys: ['belly'], labelKey: 'meas.col.belly' },
  { keys: ['thigh'], labelKey: 'meas.col.thigh' },
  { keys: ['chest'], labelKey: 'meas.col.chest' },
  { keys: ['bicepsL', 'bicepsP'], labelKey: 'meas.col.biceps' },
];

/** Accepts "77.5" and "77,5". Empty text is null, anything that is not a number is NaN. */
function toNumber(raw: string): number | null {
  const s = raw.trim().replace(',', '.');
  if (s === '') return null;
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}

export default function MeasurementsPage() {
  const { me } = useAuth();
  const { t } = useI18n();
  const errorText = useErrorText();
  const ownPersonId = me!.personId;
  const orderedPersons = orderForViewer(me!.persons, ownPersonId, me!.columnOrder);
  const rank = (personId: string) => {
    const i = orderedPersons.findIndex((p) => p.id === personId);
    return i < 0 ? orderedPersons.length : i;
  };

  const [rows, setRows] = useState<Measurement[]>([]);
  /** "all" or a person id. */
  const [filter, setFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTexts, setEditTexts] = useState<Texts>({});
  const [addPersonId, setAddPersonId] = useState<string>(ownPersonId);
  const [addTexts, setAddTexts] = useState<Texts>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setRows(await api<Measurement[]>('/api/measurements'));
  };

  useEffect(() => {
    load().catch((e) => setError(errorText(e)));
  }, []);

  const nextWeekFor = (personId: string) => {
    const weeks = rows.filter((r) => r.personId === personId).map((r) => r.week);
    return weeks.length ? Math.max(...weeks) + 1 : 1;
  };

  /** Turns the raw input text into a request body, or into the message to show. */
  const readForm = (personId: string, weekRaw: string, texts: Texts): { body: Body } | { error: string } => {
    const weekText = weekRaw.trim();
    const week = Number(weekText);
    if (!/^\d+$/.test(weekText) || week < 1) return { error: t('meas.invalidWeek') };
    const nums = {} as Record<NumField, number | null>;
    for (const f of MEASURE_FIELDS) {
      const raw = texts[f.key] ?? '';
      const n = toNumber(raw);
      if (n !== null && Number.isNaN(n)) return { error: t('meas.invalidNumber', { value: raw.trim() }) };
      nums[f.key] = n;
    }
    return { body: { personId, week, ...nums } };
  };

  const setEditText = (key: string, raw: string) => setEditTexts((prev) => ({ ...prev, [key]: raw }));
  const setAddText = (key: string, raw: string) => setAddTexts((prev) => ({ ...prev, [key]: raw }));

  const startEdit = (m: Measurement) => {
    const texts: Texts = { week: String(m.week) };
    for (const f of MEASURE_FIELDS) texts[f.key] = m[f.key] === null ? '' : String(m[f.key]);
    setEditingId(m.id);
    setEditTexts(texts);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTexts({});
  };

  const saveEdit = async (m: Measurement) => {
    const form = readForm(m.personId, editTexts.week ?? '', editTexts);
    if ('error' in form) {
      setError(form.error);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api(`/api/measurements/${m.id}`, { method: 'PUT', body: JSON.stringify(form.body) });
      cancelEdit();
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const changeAddPerson = (personId: string) => {
    setAddPersonId(personId);
    // The week goes back to the default (next free week) of the newly selected person.
    setAddTexts((prev) => {
      const next = { ...prev };
      delete next.week;
      return next;
    });
  };

  const addMeasurement = async () => {
    const form = readForm(addPersonId, addTexts.week ?? String(nextWeekFor(addPersonId)), addTexts);
    if ('error' in form) {
      setError(form.error);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api('/api/measurements', { method: 'POST', body: JSON.stringify(form.body) });
      setAddTexts({});
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm(t('meas.confirmDelete'))) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/measurements/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const visible = rows
    .filter((r) => filter === 'all' || r.personId === filter)
    .sort((a, b) => rank(a.personId) - rank(b.personId) || a.week - b.week);

  const filterOptions = [
    { id: 'all', label: t('meas.filter.all'), color: undefined as string | undefined },
    ...orderedPersons.map((p) => ({ id: p.id, label: p.displayName, color: personColor(p.color) as string | undefined })),
  ];

  const personDot = (personId: string) => {
    const person = orderedPersons.find((p) => p.id === personId);
    return <span className="meas-dot" style={{ background: personColor(person?.color) }} aria-hidden="true" />;
  };

  /** Inputs for one table cell; the biceps pair is rendered as "L / P". */
  const renderInputs = (keys: NumField[], texts: Texts, setText: (key: string, raw: string) => void) =>
    keys.map((key, i) => (
      <span key={key} className="meas-pair">
        {i > 0 && <span className="muted">/</span>}
        <input
          inputMode="decimal"
          className="meas-num"
          aria-label={t(`meas.col.${key}`)}
          value={texts[key] ?? ''}
          onChange={(e) => setText(key, e.target.value)}
        />
      </span>
    ));

  return (
    <div className="stack meas-page">
      <MeasurementChart rows={rows} persons={orderedPersons} field="weight" titleKey="chart.weight" unit="kg" />
      <MeasurementChart rows={rows} persons={orderedPersons} field="waist" titleKey="chart.waist" unit="cm" />

      <section className="card">
        <h2>{t('meas.title')}</h2>
        <div className="meas-filter-row" role="group" aria-label={t('meas.filter.label')}>
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className="ghost small meas-filter"
              aria-pressed={filter === opt.id}
              onClick={() => setFilter(opt.id)}
            >
              {opt.color && <span className="meas-dot" style={{ background: opt.color }} aria-hidden="true" />}
              {opt.label}
            </button>
          ))}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table className="meas-table">
            <thead>
              <tr>
                <th>{t('meas.col.person')}</th>
                <th>{t('meas.col.week')}</th>
                {GROUPS.map((g) => <th key={g.labelKey}>{t(g.labelKey)}</th>)}
                <th aria-label={t('meas.col.actions')} />
              </tr>
            </thead>
            <tbody>
              <tr className="meas-add">
                <td>
                  <select
                    aria-label={t('meas.col.person')}
                    value={addPersonId}
                    disabled={busy}
                    onChange={(e) => changeAddPerson(e.target.value)}
                  >
                    {orderedPersons.map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
                  </select>
                </td>
                <td>
                  <input
                    inputMode="numeric"
                    className="meas-num meas-week"
                    aria-label={t('meas.col.week')}
                    value={addTexts.week ?? String(nextWeekFor(addPersonId))}
                    onChange={(e) => setAddText('week', e.target.value)}
                  />
                </td>
                {GROUPS.map((g) => <td key={g.labelKey}>{renderInputs(g.keys, addTexts, setAddText)}</td>)}
                <td className="row-actions">
                  <button className="primary small" disabled={busy} onClick={addMeasurement}>{t('meas.add')}</button>
                </td>
              </tr>

              {visible.length === 0 && (
                <tr>
                  <td colSpan={GROUPS.length + 3} className="muted">{t('meas.empty')}</td>
                </tr>
              )}

              {visible.map((m) =>
                m.id === editingId ? (
                  <tr key={m.id} className="active">
                    <td>
                      <span className="meas-person">{personDot(m.personId)}{m.personName}</span>
                    </td>
                    <td>
                      <input
                        inputMode="numeric"
                        className="meas-num meas-week"
                        aria-label={t('meas.col.week')}
                        value={editTexts.week ?? ''}
                        onChange={(e) => setEditText('week', e.target.value)}
                      />
                    </td>
                    {GROUPS.map((g) => <td key={g.labelKey}>{renderInputs(g.keys, editTexts, setEditText)}</td>)}
                    <td className="row-actions">
                      <button className="primary small" disabled={busy} onClick={() => saveEdit(m)}>{t('meas.save')}</button>
                      <button className="ghost small" disabled={busy} onClick={cancelEdit}>{t('meas.cancel')}</button>
                      <button className="ghost small danger" disabled={busy} onClick={() => remove(m.id)}>{t('meas.delete')}</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={m.id}>
                    <td>
                      <span className="meas-person">{personDot(m.personId)}{m.personName}</span>
                    </td>
                    <td>{m.week}</td>
                    {GROUPS.map((g) => <td key={g.labelKey}>{g.keys.map((k) => fmt(m[k])).join(' / ')}</td>)}
                    <td className="row-actions">
                      <button className="ghost small" disabled={busy || editingId !== null} onClick={() => startEdit(m)}>{t('meas.edit')}</button>
                      <button className="ghost small danger" disabled={busy} onClick={() => remove(m.id)}>{t('meas.delete')}</button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function fmt(v: number | null): string {
  return v === null ? '—' : v.toFixed(1);
}
