import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import LangSwitch from './LangSwitch';

export default function Layout({ children }: { children: ReactNode }) {
  const { me, logout } = useAuth();
  const { t } = useI18n();

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">Duommy</div>
        <nav className="nav" aria-label={t('nav.plan')}>
          <NavLink to="/plan">{t('nav.plan')}</NavLink>
          <NavLink to="/pomiary">{t('nav.measurements')}</NavLink>
          <NavLink to="/para">{t('nav.couple')}</NavLink>
        </nav>
        <LangSwitch />
        <button className="ghost" onClick={logout} title={me?.email}>{t('nav.logout')}</button>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
