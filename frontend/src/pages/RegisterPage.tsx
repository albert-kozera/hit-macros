import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { useErrorText, useI18n } from '../i18n';
import LangSwitch from '../components/LangSwitch';

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useI18n();
  const errorText = useErrorText();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(email, password, displayName);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-lang"><LangSwitch /></div>
      <form className="card auth-card" onSubmit={submit}>
        <h1>{t('register.title')}</h1>
        <label>
          {t('register.name')}
          <input required maxLength={40} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </label>
        <label>
          {t('register.email')}
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          {t('register.password')}
          <input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? t('register.submitting') : t('register.submit')}</button>
        <p className="muted small">{t('register.haveAccount')} <Link to="/login">{t('register.login')}</Link></p>
      </form>
    </div>
  );
}
