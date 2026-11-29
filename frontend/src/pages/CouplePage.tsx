import { useState, type FormEvent } from 'react';
import { api, errorText } from '../api';
import { useAuth } from '../auth';
import type { InviteResponse } from '../types';

export default function CouplePage() {
  const { me, refresh } = useAuth();
  const [code, setCode] = useState<InviteResponse | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!me) return null;
  const full = me.members.length >= 2;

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
      setMessage('Połączono. Od teraz dane są wspólne.');
      await refresh();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Twoja para</h2>
        <ul className="members">
          {me.members.map((m) => (
            <li key={m.id}>{m.displayName}{m.id === me.id ? ' (Ty)' : ''}</li>
          ))}
        </ul>
        <p className="muted">
          {full ? 'Para jest pełna. Wszystkie dane są wspólne.' : 'Zaproś partnera, żeby zobaczyć wspólne dane.'}
        </p>
        {!full && (
          <>
            <button className="primary" onClick={invite}>Wygeneruj kod zaproszenia</button>
            {code && (
              <div className="code-box">
                <span className="code">{code.code}</span>
                <span className="muted small">ważny do {new Date(code.expiresAt).toLocaleDateString('pl-PL')}, jednorazowy</span>
              </div>
            )}
          </>
        )}
      </section>

      {!full && (
        <section className="card">
          <h2>Dołącz do partnera</h2>
          <p className="muted small">Działa tylko, gdy Twoje konto nie ma jeszcze pomiarów.</p>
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

      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
