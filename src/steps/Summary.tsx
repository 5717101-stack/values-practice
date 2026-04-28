import { useState, useCallback } from 'react';
import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';
import { StepNavigation } from '../components/StepNavigation';
import { analyzeWithGemini } from '../utils/geminiAnalysis';
import { generatePdf } from '../utils/generatePdf';

export function Summary() {
  const { t } = useI18n();
  const store = useValuesStore();
  const [phase, setPhase] = useState<'idle' | 'analyzing' | 'generating_pdf' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  const hasApiKey = !!import.meta.env.VITE_GEMINI_API_KEY;

  function getValueName(id: string) {
    const standard = t.values.find((v) => v.id === id);
    if (standard) return standard.name;
    const custom = store.customValues.find((cv) => cv.id === id);
    if (custom) return t.lang === 'he' ? custom.name_he : custom.name_en;
    return id;
  }

  const reflectionSections: { key: string; title: string; questions: string[] }[] = [
    { key: 'experience', ...t.steps.experience },
    { key: 'valuesInAction', ...t.steps.valuesInAction },
    { key: 'decisionMaking', ...t.steps.decisionMaking },
    { key: 'translateToAction', ...t.steps.translateToAction },
    { key: 'closing', ...t.steps.closing },
  ];

  const handleAnalyzeAndPdf = useCallback(async () => {
    setPhase('analyzing');
    setError('');

    try {
      const analysis = await analyzeWithGemini(store, () => {});
      store.setAiAnalysis(analysis);

      setPhase('generating_pdf');
      const freshStore = useValuesStore.getState();
      await generatePdf(freshStore);
      setPhase('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setPhase('error');
    }
  }, [store]);

  const phaseLabels: Record<string, { label: string; sublabel: string }> = {
    idle: {
      label: t.lang === 'he' ? 'נתח וצור PDF' : 'Analyze & Create PDF',
      sublabel: t.lang === 'he' ? 'הPDF יכלול גרסה באנגלית ובעברית' : 'PDF includes English & Hebrew versions',
    },
    analyzing: {
      label: t.lang === 'he' ? 'מנתח את הערכים שלך...' : 'Analyzing your values...',
      sublabel: t.lang === 'he' ? 'הקואצ\'ר AI קורא את הרפלקציות שלך' : 'AI coach is reading your reflections',
    },
    generating_pdf: {
      label: t.lang === 'he' ? 'מייצר PDF...' : 'Generating PDF...',
      sublabel: t.lang === 'he' ? 'עוד רגע מוכן' : 'Almost ready',
    },
    done: {
      label: t.lang === 'he' ? 'נתח שוב וצור PDF חדש' : 'Re-analyze & New PDF',
      sublabel: t.lang === 'he' ? 'הPDF הורד בהצלחה' : 'PDF downloaded successfully',
    },
    error: {
      label: t.lang === 'he' ? 'נסה שוב' : 'Try Again',
      sublabel: '',
    },
  };

  const isWorking = phase === 'analyzing' || phase === 'generating_pdf';

  return (
    <div className="step-transition mx-auto max-w-2xl">
      <div className="mb-6 text-center sm:mb-8">
        <h2 className="text-xl font-bold text-warm-600 sm:text-2xl">{t.steps.summary.title}</h2>
        <p className="mt-1.5 text-sm text-warm-500 sm:mt-2 sm:text-base">{t.steps.summary.subtitle}</p>
      </div>

      {/* Top 5 Values */}
      <div className="mb-6 rounded-xl border border-sage-200 bg-sage-50 p-4 sm:mb-8 sm:p-6">
        <h3 className="mb-3 text-base font-semibold text-sage-600 sm:mb-4 sm:text-lg">{t.steps.summary.yourTop5}</h3>
        <div className="space-y-3 sm:space-y-4">
          {store.ranked5.map((id, index) => (
            <div key={id} className="rounded-lg border border-sage-200 bg-white p-3 sm:p-4">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-sage-500 text-xs font-bold text-white sm:h-8 sm:w-8 sm:text-sm">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-warm-600 sm:text-base">{getValueName(id)}</div>
                  {store.definitions[id] && (
                    <p className="mt-0.5 text-xs text-warm-400 sm:mt-1 sm:text-sm">{store.definitions[id]}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reflections */}
      {reflectionSections.map((section) => {
        const answers = store.reflections[section.key];
        if (!answers) return null;
        const hasAnswers = section.questions.some((_, i) => answers[i]?.trim());
        if (!hasAnswers) return null;

        return (
          <div key={section.key} className="mb-4 rounded-xl border border-warm-200 bg-white p-4 shadow-sm sm:mb-6 sm:p-6">
            <h3 className="mb-3 text-sm font-semibold text-warm-600 sm:mb-4 sm:text-base">{section.title}</h3>
            <div className="space-y-2.5 sm:space-y-3">
              {section.questions.map((question, i) => {
                if (!answers[i]?.trim()) return null;
                return (
                  <div key={i}>
                    <p className="text-xs font-medium text-warm-500 sm:text-sm">{question}</p>
                    <p className="mt-0.5 text-xs text-warm-400 whitespace-pre-wrap sm:mt-1 sm:text-sm">{answers[i]}</p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Single Action Button + Spinner */}
      {hasApiKey ? (
        <div className="mt-6 sm:mt-8">
          {isWorking ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-ocean-200 bg-ocean-50/50 p-8 sm:p-10">
              <div className="relative">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-ocean-200 border-t-ocean-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ocean-500">
                    <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                  </svg>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-ocean-600">{phaseLabels[phase].label}</p>
                <p className="mt-1 text-xs text-ocean-400">{phaseLabels[phase].sublabel}</p>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <button
                onClick={handleAnalyzeAndPdf}
                className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-ocean-500 to-sage-500 px-8 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg active:scale-95 sm:px-10 sm:py-3.5 sm:text-base"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform group-hover:rotate-12">
                  <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                </svg>
                {phaseLabels[phase].label}
              </button>
              <p className="mt-2 text-xs text-warm-400">{phaseLabels[phase].sublabel}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-dashed border-warm-300 bg-warm-100/50 p-5 text-center">
          <p className="text-sm text-warm-400">
            {t.lang === 'he'
              ? 'להפעלת ניתוח AI, הוסף VITE_GEMINI_API_KEY לקובץ .env'
              : 'To enable AI analysis, add VITE_GEMINI_API_KEY to your .env file'}
          </p>
        </div>
      )}

      <StepNavigation />
    </div>
  );
}
