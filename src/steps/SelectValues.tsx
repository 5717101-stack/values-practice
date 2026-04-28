import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';
import { ValueCard } from '../components/ValueCard';
import { StepNavigation } from '../components/StepNavigation';
import type { Value } from '../i18n/types';

interface SelectValuesProps {
  step: 'select15' | 'select10' | 'select5';
}

function useSelectionConfig(step: SelectValuesProps['step']) {
  const { t } = useI18n();
  const store = useValuesStore();

  const configs = {
    select15: {
      title: t.steps.select15.title,
      instruction: t.steps.select15.instruction,
      targetCount: 15,
      allValues: [...t.values, ...store.customValues.map((cv) => ({
        id: cv.id,
        name: t.lang === 'he' ? cv.name_he : cv.name_en,
        description: t.lang === 'he' ? cv.desc_he : cv.desc_en,
      }))],
      selectedIds: store.selected15,
      setSelected: store.setSelected15,
      mode: 'add' as const,
    },
    select10: {
      title: t.steps.select10.title,
      instruction: t.steps.select10.instruction,
      targetCount: 10,
      allValues: getValuesById(t.values, store.customValues, store.selected15, t.lang),
      selectedIds: store.selected10,
      setSelected: store.setSelected10,
      mode: 'remove' as const,
    },
    select5: {
      title: t.steps.select5.title,
      instruction: t.steps.select5.instruction,
      targetCount: 5,
      allValues: getValuesById(t.values, store.customValues, store.selected10, t.lang),
      selectedIds: store.selected5,
      setSelected: store.setSelected5,
      mode: 'remove' as const,
    },
  };

  return configs[step];
}

function getValuesById(
  allValues: Value[],
  customValues: { id: string; name_en: string; name_he: string; desc_en: string; desc_he: string }[],
  ids: string[],
  lang: 'en' | 'he'
): Value[] {
  return ids.map((id) => {
    const standard = allValues.find((v) => v.id === id);
    if (standard) return standard;
    const custom = customValues.find((cv) => cv.id === id);
    if (custom) return { id: custom.id, name: lang === 'he' ? custom.name_he : custom.name_en, description: lang === 'he' ? custom.desc_he : custom.desc_en };
    return { id, name: id, description: '' };
  });
}

export function SelectValues({ step }: SelectValuesProps) {
  const { t } = useI18n();
  const config = useSelectionConfig(step);

  function initFromPrevious() {
    if (step === 'select10' && config.selectedIds.length === 0) {
      const store = useValuesStore.getState();
      store.setSelected10([...store.selected15]);
    }
    if (step === 'select5' && config.selectedIds.length === 0) {
      const store = useValuesStore.getState();
      store.setSelected5([...store.selected10]);
    }
  }
  if ((step === 'select10' || step === 'select5') && config.selectedIds.length === 0) {
    initFromPrevious();
  }

  function handleToggle(id: string) {
    if (config.mode === 'add') {
      if (config.selectedIds.includes(id)) {
        config.setSelected(config.selectedIds.filter((v) => v !== id));
      } else if (config.selectedIds.length < config.targetCount) {
        config.setSelected([...config.selectedIds, id]);
      }
    } else {
      if (config.selectedIds.includes(id)) {
        if (config.selectedIds.length > config.targetCount) {
          config.setSelected(config.selectedIds.filter((v) => v !== id));
        }
      }
    }
  }

  const isComplete = config.selectedIds.length === config.targetCount;

  const counterText = config.mode === 'add'
    ? `${config.selectedIds.length} / ${config.targetCount} ${t.app.selected}`
    : `${config.selectedIds.length - config.targetCount} ${t.app.remaining}`;

  return (
    <div className="step-transition">
      <div className="mb-4 text-center sm:mb-6">
        <h2 className="text-xl font-bold text-warm-600 sm:text-2xl">{config.title}</h2>
        <p className="mt-1.5 text-sm text-warm-500 sm:mt-2 sm:text-base">{config.instruction}</p>
        <div className={`mt-2.5 inline-block rounded-full px-3.5 py-1 text-xs font-semibold sm:mt-3 sm:px-4 sm:py-1.5 sm:text-sm ${isComplete ? 'bg-sage-100 text-sage-600' : 'bg-warm-100 text-warm-500'}`}>
          {counterText}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2 md:grid-cols-4">
        {config.allValues.map((value) => {
          const isSelected = config.selectedIds.includes(value.id);
          const canSelect = config.mode === 'add'
            ? config.selectedIds.length < config.targetCount || isSelected
            : config.selectedIds.length > config.targetCount || !isSelected;

          return (
            <ValueCard
              key={value.id}
              name={value.name}
              description={value.description}
              selected={isSelected}
              onClick={() => handleToggle(value.id)}
              disabled={!canSelect}
            />
          );
        })}
      </div>

      <StepNavigation canProceed={isComplete} />
    </div>
  );
}
