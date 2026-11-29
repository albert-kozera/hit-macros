import { useEffect, useState, type FormEvent } from 'react';
import { api, errorText } from '../api';
import { useAuth } from '../auth';
import type { InviteResponse, PersonDto } from '../types';

/** Account and couple settings. A new account is single; it becomes a duo by linking. */
export default function CouplePage() {
  const { me, refresh } = useAuth();
  const [code, setCode] = useState<InviteResponse | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [claimable, setClaimable] = useState<PersonDto[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isDuo = (me?.persons.length ?? 0) >= 2;

  useEffect(() => {
    if (isDuo) return;
    api<PersonDto[]>('/api/households/claimable')
      .then(setClaimable)
      .catch((e) => setError(errorText(e)));
  }, [isDuo]);

  if (!me) return null;

  const invite = async () => {
    setError(null);
    try {
      setCode(await api<InviteResponse>('/api/households/invites', { method: 'POST' }));
    } catch (e) {
      setError(errorText(e));
    }
  };

  const join = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api('/api/households/join', { method: 'POST', body: JSON.stringify({ code: joinCode }) });
      setMessage('Połączono. Od teraz plan i pomiary są wspólne.');
      await refresh();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const claim = async (personId: string) => {
    setError(null);
    try {
      await api('/api/households/claim', { method: 'POST', body: JSON.stringify({ personId }) });
      setMessage('Przypisano dane startowe do Twojego konta.');
      await refresh();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>{isDuo ? 'Wasze duo' : 'Twoje konto'}</h2>
        <ul className="members">
          {me.persons.map((p) => (
            <li key={p.id}>
              {p.displayName}
              {p.id === me.personId ? ' (Ty)' : ''}
              {!p.linked && <span className="muted small"> — bez konta</span>}
            </li>
          ))}
        </ul>
        <p className="muted">
          {isDuo
            ? 'Wszystkie dane są wspólne. Zmiana jednego konta widoczna jest w drugim.'
            : 'Konto jest jednoosobowe. Połącz je z partnerem, żeby utworzyć duo.'}
        </p>
        {!isDuo && (
          <>
            <button className="primary" onClick={invite}>Wygeneruj kod dla partnera</button>
            {code && (
              <div className="code-box">
                <span className="code">{code.code}</span>
                <span className="muted small">
                  ważny do {new Date(code.expiresAt).toLocaleDateString('pl-PL')}, jednorazowy
                </span>
              </div>
            )}
          </>
        )}
      </section>

      {!isDuo && (
        <section className="card">
          <h2>Dołącz kodem partnera</h2>
          <p className="muted small">Działa, gdy Twoje konto nie ma jeszcze pomiarów.</p>
          <form className="inline-form" onSubmit={join}>
            <input
              aria-label="Kod zaproszenia"
              placeholder="np. K7QX2M9A"
              maxLength={16}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            />
            <button className="primary" disabled={joinCode.trim().length < 6}>Dołącz</button>
          </form>
        </section>
      )}

      {!isDuo && claimable.length > 0 && (
        <section className="card">
          <h2>Dane startowe</h2>
          <p className="muted small">
            Istnieją dane startowe bez konta. Możesz przypisać je do swojego konta, jeśli to Twoje pomiary.
          </p>
          <ul className="claim-list">
            {claimable.map((p) => (
              <li key={p.id}>
                <span>{p.displayName}</span>
                <button className="ghost small" onClick={() => claim(p.id)}>Przypisz do mojego konta</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
