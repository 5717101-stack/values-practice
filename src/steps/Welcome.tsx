import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';

export function Welcome() {
  const { t } = useI18n();
  const { goNext, userName, setUserName } = useValuesStore();

  return (
    <div className="step-transition mx-auto max-w-xl">
      <div className="mb-6 text-center sm:mb-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 sm:mb-4 sm:h-16 sm:w-16">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-sage-500 sm:h-8 sm:w-8">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-warm-600 sm:text-3xl">{t.welcome.heading}</h1>
      </div>

      <div className="space-y-3 text-sm text-warm-500 sm:space-y-4 sm:text-base">
        <p className="leading-relaxed">{t.welcome.purpose1}</p>
        <p className="leading-relaxed">{t.welcome.purpose2}</p>
      </div>

      <div className="mt-6 rounded-xl border border-warm-200 bg-white p-4 shadow-sm sm:mt-8 sm:p-5">
        <h3 className="mb-2.5 text-sm font-semibold text-warm-600 sm:mb-3 sm:text-base">{t.welcome.howTo}</h3>
        <ul className="space-y-1.5 sm:space-y-2">
          {t.welcome.howToItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-warm-500 sm:text-sm">
              <span className="mt-0.5 flex-shrink-0 text-sage-400">&#10003;</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-xl border border-warm-200 bg-white p-4 shadow-sm sm:mt-8 sm:p-5">
        <label className="mb-1.5 block text-sm font-semibold text-warm-600 sm:mb-2">{t.app.nameLabel}</label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder={t.app.namePlaceholder}
          className="w-full rounded-lg border border-warm-200 bg-warm-50 p-2.5 text-sm text-warm-600 placeholder-warm-300 transition-colors focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200 sm:p-3"
          dir="auto"
        />
      </div>

      <div className="mt-6 text-center sm:mt-8">
        <button
          onClick={goNext}
          disabled={!userName.trim()}
          className={`
            w-full rounded-xl px-8 py-3 text-base font-semibold shadow-md transition-all active:scale-95 sm:w-auto sm:px-10
            ${
              userName.trim()
                ? 'bg-sage-500 text-white hover:bg-sage-600 hover:shadow-lg'
                : 'cursor-not-allowed bg-warm-200 text-warm-400'
            }
          `}
        >
          {t.welcome.begin}
        </button>
      </div>
    </div>
  );
}
