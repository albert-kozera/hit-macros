import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useAuth } from '../auth';
import { api } from '../api';
import { useErrorText, useI18n } from '../i18n';
import { orderForViewer } from '../order';
import { personColor } from '../palette';
import type { DayDetail, DayInfo, PersonDto, PersonTotals, ShoppingList } from '../types';
import './plan.css';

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

/** Sets the per-column accent colour as a CSS variable; the hex comes from palette.ts only. */
function accentStyle(color: string): CSSProperties {
  return { '--person-color': color } as CSSProperties;
}

export default function PlanPage() {
  const { t } = useI18n();
  const errorText = useErrorText();
  const { me } = useAuth();
  const [days, setDays] = useState<DayInfo[] | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  // The last loaded data stays on screen (dimmed) until the next day/multiplier arrives.
  const [detail, setDetail] = useState<DayDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [shop, setShop] = useState<ShoppingList | null>(null);
  const [shopLoading, setShopLoading] = useState(false);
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

  // Cancel flag: a response for a day we already left must not overwrite the newer one.
  useEffect(() => {
    if (current === null) return;
    let cancelled = false;
    setDetailLoading(true);
    api<DayDetail>(`/api/plan/days/${current}`)
      .then((d) => {
        if (cancelled) return;
        setDetail(d);
        setDetailLoading(false);
      })
      .catch((e) => {
        if (!cancelled) setError(errorText(e));
      });
    return () => {
      cancelled = true;
    };
  }, [current]);

  useEffect(() => {
    if (current === null) return;
    let cancelled = false;
    setShopLoading(true);
    api<ShoppingList>(`/api/plan/days/${current}/shopping?multiplier=${multiplier}`)
      .then((s) => {
        if (cancelled) return;
        setShop(s);
        setShopLoading(false);
      })
      .catch((e) => {
        if (!cancelled) setError(errorText(e));
      });
    return () => {
      cancelled = true;
    };
  }, [current, multiplier]);

  const dayChecks = useMemo(() => (current === null ? [] : checked[String(current)] ?? []), [checked, current]);

  // Columns: the viewer's own person left or right per account setting; totals keep server order otherwise.
  const columns = useMemo(() => {
    if (!detail) return [];
    const totalsById = new Map<string, PersonTotals>(detail.totals.map((p) => [p.personId, p]));
    const viewerOrder: PersonDto[] = me ? orderForViewer(me.persons, me.personId, me.columnOrder) : [];
    const ids = viewerOrder.map((p) => p.id).filter((id) => totalsById.has(id));
    for (const p of detail.totals) if (!ids.includes(p.personId)) ids.push(p.personId);
    return ids.flatMap((id) => {
      const totals = totalsById.get(id);
      if (!totals) return [];
      const color = personColor(viewerOrder.find((p) => p.id === id)?.color);
      return [{ personId: id, totals, color }];
    });
  }, [detail, me]);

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
    <div className="stack plan-page">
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
        <section className={`card${detailLoading ? ' loading' : ''}`} aria-busy={detailLoading}>
          {detail.meals.length === 0 ? (
            <p className="muted">{t('plan.noMeals')}</p>
          ) : (
            <div className="table-wrap">
              <table className="meal-table">
                <thead>
                  <tr>
                    <th scope="col">{t('plan.meal')}</th>
                    {columns.map((c) => (
                      <th scope="col" key={c.personId} className="person-col" style={accentStyle(c.color)}>
                        {c.totals.personName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detail.meals.map((meal) => (
                    <tr key={meal.name}>
                      <th scope="row" className="meal-name">
                        <strong>{meal.name}</strong>
                      </th>
                      {columns.map((c) => {
                        const col = meal.persons.find((p) => p.personId === c.personId);
                        return (
                          <td key={c.personId}>
                            {col && col.items.length > 0 && (
                              <>
                                <ul className="items">
                                  {col.items.map((i, idx) => (
                                    <li key={`${i.product}-${idx}`}>
                                      <strong>{i.product}</strong> {i.amount} {i.unit}
                                    </li>
                                  ))}
                                </ul>
                                <div className="macros">
                                  <span>{col.kcal} kcal</span>
                                  <span>B {col.b} g</span>
                                  <span>T {col.t} g</span>
                                  <span>W {col.w} g</span>
                                </div>
                              </>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="total-row">
                    <th scope="row">{t('plan.daySum')}</th>
                    {columns.map((c) => {
                      const p = c.totals;
                      return (
                        <td key={c.personId}>
                          <div className="total-kcal">
                            {p.kcal} <span>kcal</span>
                          </div>
                          <div className="macros">
                            <span>B {p.b} g</span>
                            <span>T {p.t} g</span>
                            <span>W {p.w} g</span>
                          </div>
                          <div className="macros">
                            <span>
                              {p.percentB}% / {p.percentT}% / {p.percentW}%
                            </span>
                            {p.proteinPerKg !== null && (
                              <span>
                                {t('plan.protein')} {p.proteinPerKg} g/kg
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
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
          <div className={`shop-body${shopLoading ? ' loading' : ''}`} aria-busy={shopLoading}>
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
                              <input
                                type="checkbox"
                                checked={done}
                                disabled={shopLoading}
                                onChange={() => toggle(item.product)}
                              />
                              <span>{item.product}</span>
                              <span className="amount">{item.amount} {item.unit}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                <button
                  className="ghost small"
                  onClick={resetChecks}
                  disabled={shopLoading || dayChecks.length === 0}
                >
                  {t('plan.resetChecks')}
                </button>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
