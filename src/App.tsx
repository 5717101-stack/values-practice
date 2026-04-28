import { I18nProvider } from './i18n/context';
import { useI18n } from './i18n/context';
import { LanguageToggle } from './components/LanguageToggle';
import { ProgressBar } from './components/ProgressBar';
import { useValuesStore } from './store/useValuesStore';
import { Welcome } from './steps/Welcome';
import { SelectValues } from './steps/SelectValues';
import { RankValues } from './steps/RankValues';
import { DefineValues } from './steps/DefineValues';
import { ReflectionStep } from './steps/ReflectionStep';
import { Summary } from './steps/Summary';

function StepRouter() {
  const currentStep = useValuesStore((s) => s.currentStep);

  switch (currentStep) {
    case 'welcome':
      return <Welcome />;
    case 'select15':
      return <SelectValues step="select15" />;
    case 'select10':
      return <SelectValues step="select10" />;
    case 'select5':
      return <SelectValues step="select5" />;
    case 'rank5':
      return <RankValues />;
    case 'define':
      return <DefineValues />;
    case 'experience':
      return <ReflectionStep stepKey="experience" />;
    case 'valuesInAction':
      return <ReflectionStep stepKey="valuesInAction" />;
    case 'decisionMaking':
      return <ReflectionStep stepKey="decisionMaking" />;
    case 'translateToAction':
      return <ReflectionStep stepKey="translateToAction" />;
    case 'closing':
      return <ReflectionStep stepKey="closing" />;
    case 'summary':
      return <Summary />;
    default:
      return <Welcome />;
  }
}

function AppContent() {
  const { t } = useI18n();
  const { resetAll, currentStep } = useValuesStore();

  function handleReset() {
    if (window.confirm(t.app.resetConfirm)) {
      resetAll();
    }
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-warm-200 bg-warm-50/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sage-100 sm:h-8 sm:w-8">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-sage-500 sm:h-[18px] sm:w-[18px]">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <h1 className="text-xs font-semibold text-warm-600 sm:text-sm">{t.app.title}</h1>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {currentStep !== 'welcome' && (
              <button
                onClick={handleReset}
                className="rounded-full border border-warm-200 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-warm-400 transition-all hover:border-red-300 hover:text-red-500 sm:px-3 sm:py-1.5 sm:text-xs"
              >
                {t.app.reset}
              </button>
            )}
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-3 py-5 sm:px-4 sm:py-8">
        <ProgressBar />
        <StepRouter />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
