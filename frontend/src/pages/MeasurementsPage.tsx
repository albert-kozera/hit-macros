import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { useErrorText, useI18n } from '../i18n';
import MeasurementChart from '../components/MeasurementChart';
import { MEASURE_FIELDS, type Measurement } from '../types';

type Draft = Omit<Measurement, 'id' | 'personName'>;

const emptyDraft = (personId: string, week: number): Draft => ({
  personId,
  week,
  weight: null,
  waist: null,
  belly: null,
  thigh: null,
  chest: null,
  bicepsL: null,
  bicepsP: null,
});

export default function MeasurementsPage() {
  const { me } = useAuth();
  const { t } = useI18n();
  const errorText = useErrorText();
  const ownPersonId = me!.personId;
  const persons = me!.persons;

  const [rows, setRows] = useState<Measurement[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(ownPersonId, 1));
  // Raw text of the numeric inputs: a controlled number would drop a typed decimal point ("77." -> 77).
  const [texts, setTexts] = useState<Partial<Record<keyof Draft, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setRows(await api<Measurement[]>('/api/measurements'));
  };

  useEffect(() => {
    load().catch((e) => setError(errorText(e)));
  }, []);

  const nextWeekFor = (personId: string) => {
    const mine = rows.filter((r) => r.personId === personId).map((r) => r.week);
    return mine.length ? Math.max(...mine) + 1 : 1;
  };

  const startEdit = (m: Measurement) => {
    setEditingId(m.id);
    setDraft({ ...m });
    setTexts({});
    setError(null);
  };

  const reset = () => {
    setEditingId(null);
    setDraft(emptyDraft(ownPersonId, nextWeekFor(ownPersonId)));
    setTexts({});
  };

  const setNum = (key: keyof Draft, raw: string) => {
    setTexts((prev) => ({ ...prev, [key]: raw }));
    const value = raw.trim() === '' ? null : Number(raw.replace(',', '.'));
    setDraft((d) => ({ ...d, [key]: Number.isNaN(value) ? null : value }));
  };

  const shownValue = (key: keyof Draft): string => {
    const typed = texts[key];
    if (typed !== undefined) return typed;
    const value = draft[key];
    return value === null || value === undefined ? '' : String(value);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = JSON.stringify({ ...draft, week: Number(draft.week) });
    try {
      if (editingId === null) {
        await api('/api/measurements', { method: 'POST', body });
      } else {
        await api(`/api/measurements/${editingId}`, { method: 'PUT', body });
      }
      await load();
      reset();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm(t('measure.confirmDelete'))) return;
    try {
      await api(`/api/measurements/${id}`, { method: 'DELETE' });
      if (editingId === id) reset();
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const sorted = [...rows].sort((a, b) => a.personName.localeCompare(b.personName) || a.week - b.week);

  return (
    <div className="stack">
      <section className="card">
        <h2>{editingId === null ? t('measure.newTitle') : t('measure.editTitle')}</h2>
        <form className="grid-form" onSubmit={submit}>
          <label>
            {t('measure.person')}
            <select
              value={draft.personId}
              onChange={(e) => setDraft((d) => ({ ...d, personId: e.target.value, week: nextWeekFor(e.target.value) }))}
              disabled={editingId !== null}
            >
              {persons.map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
            </select>
          </label>
          <label>
            {t('measure.week')}
            <input type="number" min={1} required value={draft.week} onChange={(e) => setDraft((d) => ({ ...d, week: Number(e.target.value) }))} />
          </label>
          {MEASURE_FIELDS.map((f) => (
            <label key={f.key}>
              {t(f.labelKey)}
              <input inputMode="decimal" value={shownValue(f.key)} onChange={(e) => setNum(f.key, e.target.value)} />
            </label>
          ))}
          <div className="form-actions">
            {editingId !== null && <button type="button" className="ghost" onClick={reset}>{t('measure.cancel')}</button>}
            <button className="primary" disabled={busy}>{editingId === null ? t('measure.add') : t('measure.save')}</button>
          </div>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <MeasurementChart rows={rows} field="weight" titleKey="chart.weight" unit="kg" />
      <MeasurementChart rows={rows} field="waist" titleKey="chart.waist" unit="cm" />

      <section className="card">
        <h2>{t('measure.allTitle')}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Osoba</th>
                <th>{t('measure.col.week')}</th>
                <th>{t('measure.col.weight')}</th>
                <th>{t('measure.col.waist')}</th>
                <th>{t('measure.col.belly')}</th>
                <th>{t('measure.col.thigh')}</th>
                <th>{t('measure.col.chest')}</th>
                <th>{t('measure.col.biceps')}</th>
                <th aria-label={t('measure.actions')} />
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <tr key={m.id} className={m.id === editingId ? 'active' : undefined}>
                  <td>{m.personName}</td>
                  <td>{m.week}</td>
                  <td>{fmt(m.weight)}</td>
                  <td>{fmt(m.waist)}</td>
                  <td>{fmt(m.belly)}</td>
                  <td>{fmt(m.thigh)}</td>
                  <td>{fmt(m.chest)}</td>
                  <td>{fmt(m.bicepsL)} / {fmt(m.bicepsP)}</td>
                  <td className="row-actions">
                    <button className="ghost small" onClick={() => startEdit(m)}>{t('measure.edit')}</button>
                    <button className="ghost small danger" onClick={() => remove(m.id)}>{t('measure.delete')}</button>
                  </td>
                </tr>
              ))}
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
