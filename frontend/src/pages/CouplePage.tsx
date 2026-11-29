import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { useErrorText, useI18n } from '../i18n';
import { PALETTE } from '../palette';
import type { InviteResponse, PersonDto } from '../types';

const THEMES = ['light', 'dark', 'sepia', 'ocean'] as const;
const COLUMN_ORDERS = [
  { key: 'OWN_LEFT', labelKey: 'settings.columnOwnLeft' },
  { key: 'OWN_RIGHT', labelKey: 'settings.columnOwnRight' },
] as const;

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
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isDuo = (me?.persons.length ?? 0) >= 2;

  useEffect(() => {
    if (isDuo) return;
    api<PersonDto[]>('/api/households/claimable')
      .then(setClaimable)
      .catch((e) => setError(errorText(e)));
  }, [isDuo]);

  if (!me) return null;

  const ownPerson = me.persons.find((p) => p.id === me.personId);

  /** Sends one settings change, then reloads `me` so the theme and colours update everywhere. */
  const saveSetting = async (body: Record<string, string>) => {
    setSettingsError(null);
    setSettingsSaved(null);
    setSaving(true);
    try {
      await api('/api/auth/settings', { method: 'PATCH', body: JSON.stringify(body) });
      await refresh();
      setSettingsSaved(t('settings.saved'));
    } catch (err) {
      setSettingsError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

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
      <section className="stack settings-section" aria-labelledby="settings-heading">
        <h2 id="settings-heading">{t('settings.title')}</h2>

        <div className="card">
          <h3>{t('settings.colorTitle')}</h3>
          <div className="swatch-row">
            <div className="swatch-list" role="group" aria-label={t('settings.colorTitle')}>
              {PALETTE.map((c) => {
                const active = ownPerson?.color === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    className="swatch"
                    aria-pressed={active}
                    aria-label={t(`settings.color.${c.key}`)}
                    title={t(`settings.color.${c.key}`)}
                    disabled={saving}
                    style={{ background: c.hex }}
                    onClick={() => saveSetting({ personColor: c.key })}
                  />
                );
              })}
            </div>
            {ownPerson && <span className="muted">{ownPerson.displayName}</span>}
          </div>
        </div>

        <div className="card">
          <fieldset className="radio-group" disabled={saving}>
            <legend><h3>{t('settings.columnTitle')}</h3></legend>
            <p className="muted small">{t('settings.columnDesc')}</p>
            {COLUMN_ORDERS.map((o) => (
              <label key={o.key} className="radio-option">
                <input
                  type="radio"
                  name="column-order"
                  value={o.key}
                  checked={me.columnOrder === o.key}
                  onChange={() => saveSetting({ columnOrder: o.key })}
                />
                <span>{t(o.labelKey)}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="card">
          <h3>{t('settings.themeTitle')}</h3>
          <div className="theme-grid">
            {THEMES.map((key) => {
              const active = me.theme === key;
              return (
                <button
                  key={key}
                  type="button"
                  className="theme-card"
                  aria-pressed={active}
                  disabled={saving}
                  onClick={() => saveSetting({ theme: key })}
                >
                  <span className="theme-preview" data-theme={key} aria-hidden="true">
                    <span className="tp-bar" />
                    <span className="tp-surface">
                      <span className="tp-title" />
                      <span className="tp-text" />
                      <span className="tp-btn" />
                    </span>
                  </span>
                  <span className="theme-name">{t(`settings.theme.${key}`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {settingsSaved && <p className="success" role="status">{settingsSaved}</p>}
        {settingsError && <p className="error" role="alert">{settingsError}</p>}
      </section>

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
