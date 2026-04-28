import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';
import { StepNavigation } from '../components/StepNavigation';

export function DefineValues() {
  const { t } = useI18n();
  const { ranked5, definitions, setDefinition, customValues } = useValuesStore();

  function getValueName(id: string) {
    const standard = t.values.find((v) => v.id === id);
    if (standard) return standard.name;
    const custom = customValues.find((cv) => cv.id === id);
    if (custom) return t.lang === 'he' ? custom.name_he : custom.name_en;
    return id;
  }

  const allDefined = ranked5.every((id) => definitions[id]?.trim());

  return (
    <div className="step-transition mx-auto max-w-xl">
      <div className="mb-4 text-center sm:mb-6">
        <h2 className="text-xl font-bold text-warm-600 sm:text-2xl">{t.steps.define.title}</h2>
        <p className="mt-1.5 text-sm text-warm-500 sm:mt-2 sm:text-base">{t.steps.define.instruction}</p>
      </div>

      <div className="space-y-4 sm:space-y-5">
        {ranked5.map((id, index) => (
          <div key={id} className="value-card-enter rounded-xl border border-warm-200 bg-white p-4 shadow-sm sm:p-5" style={{ animationDelay: `${index * 100}ms` }}>
            <div className="mb-2.5 flex items-center gap-2.5 sm:mb-3 sm:gap-3">
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-bold text-sage-600 sm:h-8 sm:w-8 sm:text-sm">
                {index + 1}
              </span>
              <span className="text-sm font-semibold text-warm-600 sm:text-base">{getValueName(id)}</span>
            </div>
            <label className="mb-1.5 block text-xs text-warm-400 sm:mb-2 sm:text-sm">{t.steps.define.prompt}</label>
            <textarea
              value={definitions[id] || ''}
              onChange={(e) => setDefinition(id, e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-warm-200 bg-warm-50 p-2.5 text-sm text-warm-600 placeholder-warm-300 transition-colors focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200 sm:p-3"
              dir="auto"
            />
          </div>
        ))}
      </div>

      <StepNavigation canProceed={allDefined} />
    </div>
  );
}
