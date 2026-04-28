export interface Value {
  id: string;
  name: string;
  description: string;
}

export interface Translations {
  lang: 'en' | 'he';
  dir: 'ltr' | 'rtl';
  app: {
    title: string;
    subtitle: string;
    switchLang: string;
    next: string;
    back: string;
    reset: string;
    resetConfirm: string;
    downloadPdf: string;
    generatingPdf: string;
    step: string;
    of: string;
    selected: string;
    remaining: string;
    dragToRank: string;
    nameLabel: string;
    namePlaceholder: string;
    dateLabel: string;
  };
  welcome: {
    heading: string;
    purpose1: string;
    purpose2: string;
    howTo: string;
    howToItems: string[];
    begin: string;
  };
  steps: {
    select15: { title: string; instruction: string };
    select10: { title: string; instruction: string };
    select5: { title: string; instruction: string };
    rank5: { title: string; instruction: string };
    define: { title: string; instruction: string; prompt: string };
    experience: { title: string; questions: string[] };
    valuesInAction: { title: string; questions: string[] };
    decisionMaking: { title: string; questions: string[] };
    translateToAction: { title: string; questions: string[] };
    closing: { title: string; questions: string[] };
    summary: { title: string; subtitle: string; yourTop5: string; rank: string; whatItMeans: string; reflections: string };
  };
  values: Value[];
}
