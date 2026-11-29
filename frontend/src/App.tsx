import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MeasurementsPage from './pages/MeasurementsPage';
import CouplePage from './pages/CouplePage';
import PlanPage from './pages/PlanPage';

export default function App() {
  const { me, loading } = useAuth();

  if (loading) return <div className="splash">Ładowanie…</div>;

  if (!me) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/pomiary" element={<MeasurementsPage />} />
        <Route path="/para" element={<CouplePage />} />
        <Route path="*" element={<Navigate to="/pomiary" replace />} />
      </Routes>
    </Layout>
  );
}
