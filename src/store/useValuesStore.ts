import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type StepId =
  | 'welcome'
  | 'select15'
  | 'select10'
  | 'select5'
  | 'rank5'
  | 'define'
  | 'experience'
  | 'valuesInAction'
  | 'decisionMaking'
  | 'translateToAction'
  | 'closing'
  | 'summary';

export const STEP_ORDER: StepId[] = [
  'welcome',
  'select15',
  'select10',
  'select5',
  'rank5',
  'define',
  'experience',
  'valuesInAction',
  'decisionMaking',
  'translateToAction',
  'closing',
  'summary',
];

interface ValuesState {
  userName: string;
  currentStep: StepId;
  selected15: string[];
  selected10: string[];
  selected5: string[];
  ranked5: string[];
  definitions: Record<string, string>;
  reflections: Record<string, Record<number, string>>;
  customValues: { id: string; name_en: string; name_he: string; desc_en: string; desc_he: string }[];
  aiAnalysis: { en: string; he: string } | null;

  setUserName: (name: string) => void;
  setStep: (step: StepId) => void;
  goNext: () => void;
  goBack: () => void;
  setSelected15: (ids: string[]) => void;
  setSelected10: (ids: string[]) => void;
  setSelected5: (ids: string[]) => void;
  setRanked5: (ids: string[]) => void;
  setDefinition: (valueId: string, text: string) => void;
  setReflection: (stepKey: string, questionIndex: number, text: string) => void;
  addCustomValue: (v: { id: string; name_en: string; name_he: string; desc_en: string; desc_he: string }) => void;
  removeCustomValue: (id: string) => void;
  setAiAnalysis: (analysis: { en: string; he: string }) => void;
  resetAll: () => void;
}

const INITIAL_STATE = {
  userName: '',
  currentStep: 'welcome' as StepId,
  selected15: [] as string[],
  selected10: [] as string[],
  selected5: [] as string[],
  ranked5: [] as string[],
  definitions: {} as Record<string, string>,
  reflections: {} as Record<string, Record<number, string>>,
  customValues: [] as { id: string; name_en: string; name_he: string; desc_en: string; desc_he: string }[],
  aiAnalysis: null as { en: string; he: string } | null,
};

export const useValuesStore = create<ValuesState>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setUserName: (name) => set({ userName: name }),
      setStep: (step) => set({ currentStep: step }),

      goNext: () =>
        set((s) => {
          const idx = STEP_ORDER.indexOf(s.currentStep);
          if (idx < STEP_ORDER.length - 1) return { currentStep: STEP_ORDER[idx + 1] };
          return {};
        }),

      goBack: () =>
        set((s) => {
          const idx = STEP_ORDER.indexOf(s.currentStep);
          if (idx > 0) return { currentStep: STEP_ORDER[idx - 1] };
          return {};
        }),

      setSelected15: (ids) => set({ selected15: ids }),
      setSelected10: (ids) => set({ selected10: ids }),
      setSelected5: (ids) => set({ selected5: ids }),
      setRanked5: (ids) => set({ ranked5: ids }),

      setDefinition: (valueId, text) =>
        set((s) => ({ definitions: { ...s.definitions, [valueId]: text } })),

      setReflection: (stepKey, questionIndex, text) =>
        set((s) => ({
          reflections: {
            ...s.reflections,
            [stepKey]: { ...s.reflections[stepKey], [questionIndex]: text },
          },
        })),

      addCustomValue: (v) =>
        set((s) => ({ customValues: [...s.customValues, v] })),

      removeCustomValue: (id) =>
        set((s) => ({
          customValues: s.customValues.filter((v) => v.id !== id),
          selected15: s.selected15.filter((vid) => vid !== id),
          selected10: s.selected10.filter((vid) => vid !== id),
          selected5: s.selected5.filter((vid) => vid !== id),
          ranked5: s.ranked5.filter((vid) => vid !== id),
        })),

      setAiAnalysis: (analysis) => set({ aiAnalysis: analysis }),
      resetAll: () => set(INITIAL_STATE),
    }),
    { name: 'values-practice-store' }
  )
);
