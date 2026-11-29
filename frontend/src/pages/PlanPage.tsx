import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useAuth } from '../auth';
import { api } from '../api';
import { useErrorText, useI18n } from '../i18n';
import { orderForViewer } from '../order';
import { personColor } from '../palette';
import type { DayDetail, DayInfo, PersonDto, PersonTotals, ShoppingList } from '../types';
import './plan.css';

const MULTIPLIERS = [1, 2, 3, 4, 7];
const CHECK_KEY = 'duommy-shopping-checked';
const STATUS_ORDER: DayInfo['status'][] = ['COMPLETE', 'PENDING', 'QUESTION', 'EMPTY'];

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

/** Sets the per-person colour as a CSS variable; the hex comes from palette.ts only. */
function accentStyle(color: string): CSSProperties {
  return { '--person-color': color } as CSSProperties;
}

function StatusChip({ status }: { status: DayInfo['status'] }) {
  const { t } = useI18n();
  return <span className={`status-chip chip-${status}`}>{t(`plan.status.${status}`)}</span>;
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
  const [listOpen, setListOpen] = useState(false);
  const titleBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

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

  const closeList = () => {
    setListOpen(false);
    titleBtnRef.current?.focus();
  };

  // Dialog focus: move in on open, Escape closes, Tab stays inside the sheet.
  useEffect(() => {
    if (!listOpen) return;
    const sheet = sheetRef.current;
    (sheet?.querySelector<HTMLElement>('[aria-current="true"]') ?? sheet)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeList();
        return;
      }
      if (e.key !== 'Tab' || !sheet) return;
      const buttons = sheet.querySelectorAll<HTMLElement>('button');
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [listOpen]);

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

  const list = days ?? [];
  const index = list.findIndex((d) => d.day === current);
  const info = index >= 0 ? list[index] : null;
  const prevDay = index > 0 ? list[index - 1].day : null;
  const nextDay = index >= 0 && index < list.length - 1 ? list[index + 1].day : null;
  const groups = STATUS_ORDER.map((status) => ({ status, items: list.filter((d) => d.status === status) })).filter(
    (g) => g.items.length > 0,
  );

  const chooseDay = (day: number) => {
    setCurrent(day);
    closeList();
  };

  const toggle = (product: string) => {
    if (current === null) return;
    const key = String(current);
    const dayList = checked[key] ?? [];
    const next = { ...checked, [key]: dayList.includes(product) ? dayList.filter((p) => p !== product) : [...dayList, product] };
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
      <h2 className="plan-heading">{t('plan.title')}</h2>

      {info && (
        <section className="card plan-head">
          <div className="plan-head-row">
            <button
              type="button"
              className="nav-btn"
              data-testid="day-prev"
              aria-label={t('plan.prevDay')}
              disabled={prevDay === null}
              onClick={() => prevDay !== null && setCurrent(prevDay)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <div className="plan-head-center">
              <p className="plan-kicker">{t('plan.dayOf', { n: info.day, total: list.length })}</p>
              <h3 className="plan-day-title" data-testid="day-title">
                <button
                  ref={titleBtnRef}
                  type="button"
                  className="plan-title-btn"
                  data-testid="day-list-open"
                  aria-haspopup="dialog"
                  aria-expanded={listOpen}
                  onClick={() => setListOpen(true)}
                >
                  {info.title}
                  <span className="plan-caret" aria-hidden="true">▾</span>
                </button>
              </h3>
              <StatusChip status={info.status} />
            </div>
            <button
              type="button"
              className="nav-btn"
              data-testid="day-next"
              aria-label={t('plan.nextDay')}
              disabled={nextDay === null}
              onClick={() => nextDay !== null && setCurrent(nextDay)}
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </section>
      )}

      {listOpen && (
        <div className="plan-sheet-backdrop" onClick={closeList}>
          <div
            ref={sheetRef}
            className="plan-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="plan-sheet-title"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="plan-sheet-head">
              <h2 id="plan-sheet-title">{t('plan.days')}</h2>
              <button type="button" className="ghost small" onClick={closeList}>
                {t('plan.close')}
              </button>
            </div>
            {groups.map((g) => (
              <section key={g.status} className="plan-group">
                <h3>{t(`plan.status.${g.status}`)}</h3>
                <ul>
                  {g.items.map((d) => {
                    const active = d.day === current;
                    return (
                      <li key={d.day}>
                        <button
                          type="button"
                          className={`plan-day-row${active ? ' active' : ''}`}
                          aria-current={active ? 'true' : undefined}
                          onClick={() => chooseDay(d.day)}
                        >
                          <span>{d.day} · {d.title}</span>
                          {active && <span className="plan-day-mark">{t('plan.current')}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      {detail && (
        <section
          className={`card meals${detailLoading ? ' loading' : ''}`}
          aria-busy={detailLoading}
          data-testid="meals"
        >
          {detail.meals.length === 0 ? (
            <p className="muted">{t('plan.noMeals')}</p>
          ) : (
            <div className="meal-list">
              {detail.meals.map((meal) => (
                <article key={meal.name} className="meal-card">
                  <h3 className="meal-name">{meal.name}</h3>
                  <div className="meal-people">
                    {columns.map((c) => {
                      const col = meal.persons.find((p) => p.personId === c.personId);
                      return (
                        <div key={c.personId} className="person-col" style={accentStyle(c.color)}>
                          <h4 className="person-name">{c.totals.personName}</h4>
                          {col && col.items.length > 0 && (
                            <>
                              <ul className="items">
                                {col.items.map((i, idx) => (
                                  <li key={`${i.product}-${idx}`}>
                                    <span className="item-product">{i.product}</span>
                                    <span className="item-amount">
                                      {i.amount} {i.unit}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                              <div className="pills">
                                <span className="pill pill-kcal">{col.kcal} {t('plan.kcal')}</span>
                                <span className="pill" title={t('plan.macro.bFull')}>
                                  {t('plan.macro.b')} {col.b} g
                                </span>
                                <span className="pill" title={t('plan.macro.tFull')}>
                                  {t('plan.macro.t')} {col.t} g
                                </span>
                                <span className="pill" title={t('plan.macro.wFull')}>
                                  {t('plan.macro.w')} {col.w} g
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="day-sum">
            <h3>{t('plan.daySum')}</h3>
            <div className="sum-grid">
              {columns.map((c) => {
                const p = c.totals;
                const hasSplit = p.percentB !== null && p.percentT !== null && p.percentW !== null;
                const pb = p.percentB ?? 0;
                const pt = p.percentT ?? 0;
                const pw = p.percentW ?? 0;
                return (
                  <div key={c.personId} className="sum-block" style={accentStyle(c.color)}>
                    <h4 className="person-name">{p.personName}</h4>
                    <div className="sum-kcal">
                      {p.kcal} <span>{t('plan.kcal')}</span>
                    </div>
                    <div className="pills">
                      <span className="pill" title={t('plan.macro.bFull')}>
                        {t('plan.macro.b')} {p.b} g
                      </span>
                      <span className="pill" title={t('plan.macro.tFull')}>
                        {t('plan.macro.t')} {p.t} g
                      </span>
                      <span className="pill" title={t('plan.macro.wFull')}>
                        {t('plan.macro.w')} {p.w} g
                      </span>
                    </div>
                    {hasSplit && (
                      <>
                        <div
                          className="sum-bar"
                          role="img"
                          aria-label={t('plan.barLabel', { b: pb, t: pt, w: pw })}
                        >
                          <span className="seg seg-b" style={{ width: `${pb}%` }} />
                          <span className="seg seg-t" style={{ width: `${pt}%` }} />
                          <span className="seg seg-w" style={{ width: `${pw}%` }} />
                        </div>
                        <div className="sum-pct">
                          {pb}% / {pt}% / {pw}%
                        </div>
                      </>
                    )}
                    {p.proteinPerKg !== null && (
                      <div className="sum-pkg">
                        {t('plan.protein')} {p.proteinPerKg} g/kg
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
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
