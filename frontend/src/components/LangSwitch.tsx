import { useI18n } from '../i18n';
import type { Lang } from '../i18n/messages';

const LANGS: Lang[] = ['pl', 'en'];

/** PL / EN toggle. Shown in the top bar and on the login and register screens. */
export default function LangSwitch() {
  const { t, lang, setLang } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t('lang.label')}>
      {LANGS.map((l) => (
        <button
          key={l}
          className={`lang-btn${l === lang ? ' active' : ''}`}
          aria-pressed={l === lang}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
