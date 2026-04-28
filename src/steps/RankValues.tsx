import { useEffect } from 'react';
import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';
import { DragRankList } from '../components/DragRankList';
import { StepNavigation } from '../components/StepNavigation';

export function RankValues() {
  const { t } = useI18n();
  const { selected5, ranked5, setRanked5, customValues } = useValuesStore();

  useEffect(() => {
    if (ranked5.length === 0 && selected5.length === 5) {
      setRanked5([...selected5]);
    }
  }, [selected5, ranked5.length, setRanked5]);

  const items = ranked5.map((id) => {
    const standard = t.values.find((v) => v.id === id);
    if (standard) return standard;
    const custom = customValues.find((cv) => cv.id === id);
    if (custom) return { id: custom.id, name: t.lang === 'he' ? custom.name_he : custom.name_en, description: t.lang === 'he' ? custom.desc_he : custom.desc_en };
    return { id, name: id, description: '' };
  });

  return (
    <div className="step-transition mx-auto max-w-lg">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-warm-600">{t.steps.rank5.title}</h2>
        <p className="mt-2 text-warm-500">{t.steps.rank5.instruction}</p>
      </div>

      <DragRankList items={items} onReorder={setRanked5} />
      <StepNavigation canProceed={ranked5.length === 5} />
    </div>
  );
}
