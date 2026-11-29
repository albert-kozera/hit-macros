import { useEffect, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import LangSwitch from './LangSwitch';

export default function Layout({ children }: { children: ReactNode }) {
  const { me, logout } = useAuth();
  useEffect(() => {
    document.documentElement.dataset.theme = me?.theme ?? 'light';
  }, [me?.theme]);
  const { t } = useI18n();

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/plan" className="brand">Duommy</Link>
        <nav className="nav" aria-label={t('nav.measurements')}>
          <NavLink to="/pomiary">{t('nav.measurements')}</NavLink>
          <NavLink to="/kalkulator">{t('nav.calculator')}</NavLink>
          <NavLink to="/para">{t('nav.couple')}</NavLink>
        </nav>
        <LangSwitch />
        <button className="ghost" onClick={logout} title={me?.email}>{t('nav.logout')}</button>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
