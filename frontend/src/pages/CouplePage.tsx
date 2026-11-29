import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { useErrorText, useI18n } from '../i18n';
import type { InviteResponse, PersonDto } from '../types';

/** Account and couple settings. A new account is single; it becomes a duo by linking. */
export default function CouplePage() {
  const { me, refresh } = useAuth();
  const { t, lang } = useI18n();
  const errorText = useErrorText();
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
      setMessage(t('couple.joinOk'));
      await refresh();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const claim = async (personId: string) => {
    setError(null);
    try {
      await api('/api/households/claim', { method: 'POST', body: JSON.stringify({ personId }) });
      setMessage(t('couple.claimOk'));
      await refresh();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>{isDuo ? t('couple.titleDuo') : t('couple.titleSingle')}</h2>
        <ul className="members">
          {me.persons.map((p) => (
            <li key={p.id}>
              {p.displayName}
              {p.id === me.personId ? ` ${t('couple.you')}` : ''}
              {!p.linked && <span className="muted small"> — {t('couple.noAccount')}</span>}
            </li>
          ))}
        </ul>
        <p className="muted">
          {isDuo
            ? t('couple.descDuo')
            : t('couple.descSingle')}
        </p>
        {!isDuo && (
          <>
            <button className="primary" onClick={invite}>{t('couple.invite')}</button>
            {code && (
              <div className="code-box">
                <span className="code">{code.code}</span>
                <span className="muted small">
                  {t('couple.inviteValid', { date: new Date(code.expiresAt).toLocaleDateString(lang === 'pl' ? 'pl-PL' : 'en-GB') })}
                </span>
              </div>
            )}
          </>
        )}
      </section>

      {!isDuo && (
        <section className="card">
          <h2>{t('couple.joinTitle')}</h2>
          <p className="muted small">{t('couple.joinDesc')}</p>
          <form className="inline-form" onSubmit={join}>
            <input
              aria-label={t('couple.joinCode')}
              placeholder="np. K7QX2M9A"
              maxLength={16}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            />
            <button className="primary" disabled={joinCode.trim().length < 6}>{t('couple.joinSubmit')}</button>
          </form>
        </section>
      )}

      {!isDuo && claimable.length > 0 && (
        <section className="card">
          <h2>{t('couple.claimTitle')}</h2>
          <p className="muted small">
            {t('couple.claimDesc')}
          </p>
          <ul className="claim-list">
            {claimable.map((p) => (
              <li key={p.id}>
                <span>{p.displayName}</span>
                <button className="ghost small" onClick={() => claim(p.id)}>{t('couple.claimSubmit')}</button>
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
