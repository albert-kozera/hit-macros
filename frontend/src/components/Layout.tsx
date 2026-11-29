import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Layout({ children }: { children: ReactNode }) {
  const { me, logout } = useAuth();
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">Duommy</div>
        <nav className="nav" aria-label="Główna nawigacja">
          <NavLink to="/plan">Plan</NavLink>
          <NavLink to="/pomiary">Pomiary</NavLink>
          <NavLink to="/para">Para</NavLink>
        </nav>
        <button className="ghost" onClick={logout} title={me?.email}>Wyloguj</button>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
