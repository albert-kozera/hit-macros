import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import { useI18n } from './i18n';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MeasurementsPage from './pages/MeasurementsPage';
import CouplePage from './pages/CouplePage';
import PlanPage from './pages/PlanPage';
import CalculatorPage from './pages/CalculatorPage';

export default function App() {
  const { me, loading } = useAuth();
  const { t } = useI18n();

  if (loading) return <div className="splash">{t('app.loading')}</div>;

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
        <Route path="/kalkulator" element={<CalculatorPage />} />
        <Route path="/para" element={<CouplePage />} />
        <Route path="*" element={<Navigate to="/plan" replace />} />
      </Routes>
    </Layout>
  );
}
