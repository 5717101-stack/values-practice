import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';

interface StepNavigationProps {
  canProceed?: boolean;
  hideBack?: boolean;
}

export function StepNavigation({ canProceed = true, hideBack }: StepNavigationProps) {
  const { t } = useI18n();
  const { goNext, goBack, currentStep } = useValuesStore();

  const isSummary = currentStep === 'summary';

  return (
    <div className="mt-6 flex items-center justify-between sm:mt-8">
      {hideBack ? (
        <div />
      ) : (
        <button
          onClick={goBack}
          className="rounded-xl border border-warm-200 bg-white px-4 py-2 text-sm font-medium text-warm-500 shadow-sm transition-all hover:bg-warm-100 hover:shadow-md active:scale-95 sm:px-6 sm:py-2.5"
        >
          {t.app.back}
        </button>
      )}
      {!isSummary && (
        <button
          onClick={goNext}
          disabled={!canProceed}
          className={`
            rounded-xl px-6 py-2 text-sm font-semibold shadow-sm transition-all active:scale-95 sm:px-8 sm:py-2.5
            ${
              canProceed
                ? 'bg-sage-500 text-white hover:bg-sage-600 hover:shadow-md'
                : 'cursor-not-allowed bg-warm-200 text-warm-400'
            }
          `}
        >
          {t.app.next}
        </button>
      )}
    </div>
  );
}
