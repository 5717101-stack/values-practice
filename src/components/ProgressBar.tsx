import { useI18n } from '../i18n/context';
import { STEP_ORDER, type StepId, useValuesStore } from '../store/useValuesStore';

const VISIBLE_STEPS = STEP_ORDER.filter((s) => s !== 'welcome');

export function ProgressBar() {
  const { t } = useI18n();
  const currentStep = useValuesStore((s) => s.currentStep);

  if (currentStep === 'welcome') return null;

  const currentIdx = VISIBLE_STEPS.indexOf(currentStep);
  const progress = currentIdx >= 0 ? ((currentIdx + 1) / VISIBLE_STEPS.length) * 100 : 0;

  const stepLabels: Record<StepId, string> = {
    welcome: '',
    select15: t.steps.select15.title,
    select10: t.steps.select10.title,
    select5: t.steps.select5.title,
    rank5: t.steps.rank5.title,
    define: t.steps.define.title,
    experience: t.steps.experience.title,
    valuesInAction: t.steps.valuesInAction.title,
    decisionMaking: t.steps.decisionMaking.title,
    translateToAction: t.steps.translateToAction.title,
    closing: t.steps.closing.title,
    summary: t.steps.summary.title,
  };

  return (
    <div className="mb-5 sm:mb-8">
      <div className="mb-1.5 flex items-center justify-between text-xs text-warm-500 sm:mb-2 sm:text-sm">
        <span className="font-medium truncate">{stepLabels[currentStep]}</span>
        <span className="flex-shrink-0 ms-2" dir="ltr">
          {currentIdx + 1} / {VISIBLE_STEPS.length}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-warm-200 sm:h-2">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sage-400 to-sage-500 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
