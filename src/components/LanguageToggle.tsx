import { useI18n } from '../i18n/context';

export function LanguageToggle() {
  const { t, toggleLang } = useI18n();

  return (
    <button
      onClick={toggleLang}
      className="rounded-full border border-warm-300 bg-white/80 px-3 py-1 text-xs font-medium text-warm-600 shadow-sm backdrop-blur transition-all hover:bg-warm-100 hover:shadow-md active:scale-95 sm:px-4 sm:py-1.5 sm:text-sm"
    >
      {t.app.switchLang}
    </button>
  );
}
