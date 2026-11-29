import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useErrorText, useI18n } from '../i18n';
import type { DayDetail, DayInfo, ShoppingList } from '../types';

const STATUS_ICON: Record<DayInfo['status'], string> = {
  COMPLETE: '✅',
  PENDING: '⚠️',
  EMPTY: '❌',
  QUESTION: '❓',
};
const MULTIPLIERS = [1, 2, 3, 4, 7];
const CHECK_KEY = 'duommy-shopping-checked';

/** Checked shopping items, stored per day and per product name (not per amount). */
function readChecked(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(CHECK_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function writeChecked(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(CHECK_KEY, JSON.stringify(map));
  } catch {
    /* not persisted: lasts for this page visit */
  }
}

export default function PlanPage() {
  const { t } = useI18n();
  const errorText = useErrorText();
  const [days, setDays] = useState<DayInfo[] | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [detail, setDetail] = useState<DayDetail | null>(null);
  const [shop, setShop] = useState<ShoppingList | null>(null);
  const [multiplier, setMultiplier] = useState(1);
  const [checked, setChecked] = useState<Record<string, string[]>>(() => readChecked());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<DayInfo[]>('/api/plan/days')
      .then((list) => {
        setDays(list);
        if (list.length > 0) setCurrent(list[0].day);
      })
      .catch((e) => setError(errorText(e)));
  }, []);

  useEffect(() => {
    if (current === null) return;
    setDetail(null);
    api<DayDetail>(`/api/plan/days/${current}`).then(setDetail).catch((e) => setError(errorText(e)));
    api<ShoppingList>(`/api/plan/days/${current}/shopping?multiplier=${multiplier}`)
      .then(setShop)
      .catch((e) => setError(errorText(e)));
  }, [current, multiplier]);

  const dayChecks = useMemo(() => (current === null ? [] : checked[String(current)] ?? []), [checked, current]);

  const toggle = (product: string) => {
    if (current === null) return;
    const key = String(current);
    const list = checked[key] ?? [];
    const next = { ...checked, [key]: list.includes(product) ? list.filter((p) => p !== product) : [...list, product] };
    setChecked(next);
    writeChecked(next);
  };

  const resetChecks = () => {
    if (current === null || dayChecks.length === 0) return;
    if (!window.confirm(t('plan.resetConfirm'))) return;
    const next = { ...checked, [String(current)]: [] };
    setChecked(next);
    writeChecked(next);
  };

  if (error) return <p className="error" role="alert">{error}</p>;
  if (days === null) return <p className="muted">{t('app.loading')}</p>;
  if (days.length === 0) {
    return (
      <section className="card">
        <h2>{t('plan.title')}</h2>
        <p className="muted">{t('plan.empty')}</p>
      </section>
    );
  }

  return (
    <div className="stack">
      <section className="card">
        <h2>{t('plan.title')}</h2>
        <div className="day-strip" role="group" aria-label={t('plan.days')}>
          {days.map((d) => (
            <button
              key={d.day}
              className={`day-btn${d.day === current ? ' active' : ''}`}
              aria-pressed={d.day === current}
              onClick={() => setCurrent(d.day)}
              title={`${d.title} (${t(`plan.status.${d.status}`)})`}
            >
              <span className="day-no">{d.day}</span>
              <span className="day-status" aria-hidden="true">{STATUS_ICON[d.status]}</span>
            </button>
          ))}
        </div>
        {detail && <h3 className="day-title">{detail.title}</h3>}
      </section>

      {detail && (
        <section className="card">
          {detail.meals.length === 0 ? (
            <p className="muted">{t('plan.noMeals')}</p>
          ) : (
            <div className="table-wrap">
              <table className="meal-table">
                <thead>
                  <tr>
                    <th>{t('plan.meal')}</th>
                    {detail.totals.map((p) => <th key={p.personId}>{p.personName}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {detail.meals.map((meal) => (
                    <tr key={meal.name}>
                      <td className="meal-name">{meal.name}</td>
                      {meal.persons.map((col) => (
                        <td key={col.personId}>
                          {col.items.length > 0 && (
                            <>
                              <div className="items">
                                {col.items.map((i) => `${i.product} ${i.amount} ${i.unit}`).join(', ')}
                              </div>
                              <div className="macros">
                                {col.kcal} kcal · B {col.b} g · T {col.t} g · W {col.w} g
                              </div>
                            </>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="total-row">
                    <td>{t('plan.daySum')}</td>
                    {detail.totals.map((p) => (
                      <td key={p.personId}>
                        <strong>{p.kcal} kcal</strong>
                        <div className="macros">B {p.b} g · T {p.t} g · W {p.w} g</div>
                        <div className="macros">
                          {p.percentB}% / {p.percentT}% / {p.percentW}%
                          {p.proteinPerKg !== null && ` · ${t('plan.protein')} ${p.proteinPerKg} g/kg`}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      )}

      {shop && (
        <section className="card">
          <div className="shop-head">
            <h2>{t('plan.shopping')}</h2>
            <div className="multipliers" role="group" aria-label={t('plan.shoppingFor')}>
              <span className="muted small">{t('plan.shoppingFor')}:</span>
              {MULTIPLIERS.map((m) => (
                <button
                  key={m}
                  className={`mult-btn${m === multiplier ? ' active' : ''}`}
                  aria-pressed={m === multiplier}
                  onClick={() => setMultiplier(m)}
                >
                  {m} {m === 1 ? t('plan.day1') : t('plan.days7')}
                </button>
              ))}
            </div>
          </div>
          {shop.categories.length === 0 ? (
            <p className="muted">{t('plan.shopEmpty')}</p>
          ) : (
            <>
              <p className="muted small">{t('plan.gramsHint')}</p>
              {shop.categories.map((cat) => (
                <div key={cat.name} className="shop-cat">
                  <h3>{cat.name}</h3>
                  <ul className="shop-list">
                    {cat.items.map((item) => {
                      const done = dayChecks.includes(item.product);
                      return (
                        <li key={item.product} className={done ? 'done' : undefined}>
                          <label>
                            <input type="checkbox" checked={done} onChange={() => toggle(item.product)} />
                            <span>{item.product}</span>
                            <span className="amount">{item.amount} {item.unit}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              <button className="ghost small" onClick={resetChecks} disabled={dayChecks.length === 0}>
                {t('plan.resetChecks')}
              </button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
