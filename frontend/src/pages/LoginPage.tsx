import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { useErrorText, useI18n } from '../i18n';
import LangSwitch from '../components/LangSwitch';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const errorText = useErrorText();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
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
        <h1>Duommy</h1>
        <p className="muted">{t('app.tagline')}</p>
        <label>
          {t('login.email')}
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          {t('login.password')}
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? t('login.submitting') : t('login.submit')}</button>
        <p className="muted small">{t('login.noAccount')} <Link to="/register">{t('login.register')}</Link></p>
      </form>
    </div>
  );
}
