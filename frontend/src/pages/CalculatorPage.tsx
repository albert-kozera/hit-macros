import { useState } from 'react';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import './calculator.css';

/** Parses a grams input; accepts a comma or a dot. Returns null when empty, non-numeric or negative. */
function parseGrams(text: string): number | null {
  const normalised = text.trim().replace(',', '.');
  if (normalised === '') return null;
  const value = Number(normalised);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/** Yield, weight change and per-person share of the cooked dish, proportional to raw input. */
function calculate(raws: number[], cooked: number) {
  const raw = raws.reduce((sum, value) => sum + value, 0);
  const diff = raw - cooked;
  return {
    yieldPct: (cooked / raw) * 100,
    lost: diff >= 0,
    changeGrams: Math.abs(diff),
    changePct: (Math.abs(diff) / raw) * 100,
    shares: raws.map((value) => ({
      grams: (cooked * value) / raw,
      pct: (value / raw) * 100,
    })),
  };
}

export default function CalculatorPage() {
  const { me } = useAuth();
  const { t, lang } = useI18n();
  const persons = me!.persons;

  const [rawTexts, setRawTexts] = useState<Record<string, string>>({});
  const [cookedText, setCookedText] = useState('');

  const raws = persons.map((p) => parseGrams(rawTexts[p.id] ?? ''));
  const cooked = parseGrams(cookedText);
  const allRawValid = raws.every((value) => value !== null);
  const rawValues = raws.filter((value): value is number => value !== null);
  const rawTotal = rawValues.reduce((sum, value) => sum + value, 0);
  const result =
    allRawValid && cooked !== null && rawTotal > 0 ? calculate(rawValues, cooked) : null;

  const formatNum = (value: number) =>
    value.toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-US', { maximumFractionDigits: 1 });

  return (
    <section className="card calc-page">
      <h2>{t('calc.title')}</h2>
      <p className="muted calc-intro">{t('calc.intro')}</p>

      <div className="calc-inputs">
        {persons.map((person) => (
          <label key={person.id}>
            {t('calc.rawLabel', { name: person.displayName })}
            <input
              type="text"
              inputMode="decimal"
              value={rawTexts[person.id] ?? ''}
              onChange={(e) => setRawTexts((prev) => ({ ...prev, [person.id]: e.target.value }))}
            />
          </label>
        ))}
        <label>
          {t('calc.cookedLabel')}
          <input
            type="text"
            inputMode="decimal"
            value={cookedText}
            onChange={(e) => setCookedText(e.target.value)}
          />
        </label>
      </div>
      <p className="muted calc-hint">{t('calc.decimalHint')}</p>

      {result ? (
        <div className="calc-result">
          <div className="calc-row">
            <span>{t('calc.yield')}</span>
            <b>{t('calc.percent', { value: formatNum(result.yieldPct) })}</b>
          </div>
          <div className="calc-row">
            <span>{result.lost ? t('calc.loss') : t('calc.gain')}</span>
            <b>
              {t('calc.gramsPct', {
                value: formatNum(result.changeGrams),
                pct: formatNum(result.changePct),
              })}
            </b>
          </div>
          <h3 className="calc-share-title">{t('calc.shareTitle')}</h3>
          {persons.map((person, index) => {
            const share = result.shares[index];
            return (
              <div className="calc-row" key={person.id}>
                <span>{person.displayName}</span>
                <b>
                  {t('calc.gramsPct', { value: formatNum(share.grams), pct: formatNum(share.pct) })}
                </b>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="muted calc-empty">{t('calc.placeholder')}</p>
      )}
    </section>
  );
}
