import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api, errorText } from '../api';
import MeasurementChart from '../components/MeasurementChart';
import { MEASURE_FIELDS, PEOPLE, type Measurement, type Person } from '../types';

type Draft = Omit<Measurement, 'id'>;

const emptyDraft = (person: Person, week: number): Draft => ({
  person,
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
  const [rows, setRows] = useState<Measurement[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft('Oliwia', 1));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setRows(await api<Measurement[]>('/api/measurements'));
  };

  useEffect(() => {
    load().catch((e) => setError(errorText(e)));
  }, []);

  const nextWeek = useMemo(() => {
    const mine = rows.filter((r) => r.person === draft.person).map((r) => r.week);
    return mine.length ? Math.max(...mine) + 1 : 1;
  }, [rows, draft.person]);

  const startEdit = (m: Measurement) => {
    setEditingId(m.id);
    setDraft({ ...m });
    setError(null);
  };

  const reset = () => {
    setEditingId(null);
    setDraft(emptyDraft('Oliwia', nextWeek));
  };

  const setNum = (key: keyof Draft, raw: string) => {
    const value = raw.trim() === '' ? null : Number(raw.replace(',', '.'));
    setDraft((d) => ({ ...d, [key]: value }));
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
    if (!window.confirm('Usunąć ten pomiar?')) return;
    try {
      await api(`/api/measurements/${id}`, { method: 'DELETE' });
      if (editingId === id) reset();
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const sorted = [...rows].sort((a, b) => a.person.localeCompare(b.person) || a.week - b.week);

  return (
    <div className="stack">
      <section className="card">
        <h2>{editingId === null ? 'Nowy pomiar' : 'Edycja pomiaru'}</h2>
        <form className="grid-form" onSubmit={submit}>
          <label>
            Osoba
            <select value={draft.person} onChange={(e) => setDraft((d) => ({ ...d, person: e.target.value as Person }))} disabled={editingId !== null}>
              {PEOPLE.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>
            Tydzień
            <input type="number" min={1} required value={draft.week} onChange={(e) => setDraft((d) => ({ ...d, week: Number(e.target.value) }))} />
          </label>
          {MEASURE_FIELDS.map((f) => (
            <label key={f.key}>
              {f.label}
              <input inputMode="decimal" value={draft[f.key] ?? ''} onChange={(e) => setNum(f.key, e.target.value)} />
            </label>
          ))}
          <div className="form-actions">
            {editingId !== null && <button type="button" className="ghost" onClick={reset}>Anuluj</button>}
            <button className="primary" disabled={busy}>{editingId === null ? 'Dodaj pomiar' : 'Zapisz zmiany'}</button>
          </div>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <MeasurementChart rows={rows} field="weight" label="Waga" unit="kg" />
      <MeasurementChart rows={rows} field="waist" label="Talia" unit="cm" />

      <section className="card">
        <h2>Wszystkie pomiary</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Osoba</th>
                <th>Tydz.</th>
                <th>Waga</th>
                <th>Talia</th>
                <th>Brzuch</th>
                <th>Udo</th>
                <th>Klatka</th>
                <th>Biceps L/P</th>
                <th aria-label="akcje" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <tr key={m.id} className={m.id === editingId ? 'active' : undefined}>
                  <td>{m.person}</td>
                  <td>{m.week}</td>
                  <td>{fmt(m.weight)}</td>
                  <td>{fmt(m.waist)}</td>
                  <td>{fmt(m.belly)}</td>
                  <td>{fmt(m.thigh)}</td>
                  <td>{fmt(m.chest)}</td>
                  <td>{fmt(m.bicepsL)} / {fmt(m.bicepsP)}</td>
                  <td className="row-actions">
                    <button className="ghost small" onClick={() => startEdit(m)}>Edytuj</button>
                    <button className="ghost small danger" onClick={() => remove(m.id)}>Usuń</button>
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
