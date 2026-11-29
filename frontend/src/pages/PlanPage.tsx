import { useI18n } from '../i18n';

export default function PlanPage() {
  const { t } = useI18n();
  return (
    <section className="card">
      <h2>{t('plan.title')}</h2>
      <p className="muted">{t('plan.pending')}</p>
    </section>
  );
}
