import { pdf, Document, Page, Text, View, Font } from '@react-pdf/renderer';
import { createElement } from 'react';
import type { Translations } from '../i18n/types';
import { en as enT } from '../i18n/en';
import { he as heT } from '../i18n/he';

Font.register({
  family: 'Heebo',
  fonts: [
    { src: '/fonts/Heebo-Regular.ttf', fontWeight: 400 },
    { src: '/fonts/Heebo-Bold.ttf', fontWeight: 700 },
  ],
});

interface StoreSnapshot {
  userName: string;
  ranked5: string[];
  definitions: Record<string, string>;
  reflections: Record<string, Record<number, string>>;
  customValues: { id: string; name_en: string; name_he: string; desc_en: string; desc_he: string }[];
  aiAnalysis: { en: string; he: string } | null;
}

function getValueName(id: string, t: Translations, customValues: StoreSnapshot['customValues']) {
  const standard = t.values.find((v) => v.id === id);
  if (standard) return standard.name;
  const custom = customValues.find((cv) => cv.id === id);
  if (custom) return t.lang === 'he' ? custom.name_he : custom.name_en;
  return id;
}

// Lightweight RTL fix: add RLM at boundaries so punctuation renders on the correct side
const RLM = '\u200F';
function rtl(text: string, isRtl: boolean): string {
  if (!isRtl || !text) return text;
  return `${RLM}${text}${RLM}`;
}

type Align = 'left' | 'right' | 'center';
type Dir = 'ltr' | 'rtl';
type FlexDir = 'row' | 'row-reverse';

function styles(rtl: boolean) {
  const align: Align = rtl ? 'right' : 'left';
  const dir: Dir = rtl ? 'rtl' : 'ltr';
  const row: FlexDir = rtl ? 'row-reverse' : 'row';

  return {
    page: { padding: 40, paddingBottom: 60, fontFamily: 'Heebo', fontSize: 10, direction: dir },
    header: { textAlign: 'center' as Align, marginBottom: 20, borderBottom: '2 solid #c8d9c8', paddingBottom: 14 },
    title: { fontSize: 22, fontWeight: 700 as const, color: '#476847', marginBottom: 4 },
    subtitle: { fontSize: 11, color: '#8a7a6a' },
    date: { fontSize: 9, color: '#aaa', marginTop: 4 },
    langLabel: { fontSize: 9, color: '#b0b0b0', marginTop: 2 },
    sectionTitle: { fontSize: 13, fontWeight: 700 as const, color: '#476847', marginBottom: 8, marginTop: 18, borderBottom: '1 solid #e4ece4', paddingBottom: 5, textAlign: align },
    valueRow: { flexDirection: row, alignItems: 'flex-start' as const, marginBottom: 8, paddingBottom: 6, borderBottom: '0.5 solid #f0f0f0' },
    rankBadge: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#5c825c', color: '#fff', fontSize: 11, fontWeight: 700 as const, textAlign: 'center' as Align, paddingTop: 5, marginRight: rtl ? 0 : 8, marginLeft: rtl ? 8 : 0 },
    valueName: { fontSize: 11, fontWeight: 700 as const, color: '#4a3f35', textAlign: align },
    valueDef: { fontSize: 9, color: '#8a7a6a', marginTop: 2, textAlign: align },
    analysisText: { fontSize: 10, color: '#4a3f35', lineHeight: 1.6, textAlign: align, marginBottom: 4 },
    analysisBold: { fontSize: 10, fontWeight: 700 as const, color: '#476847', marginTop: 10, marginBottom: 3, textAlign: align },
    question: { fontSize: 9, fontWeight: 700 as const, color: '#6a5f55', marginBottom: 2, marginTop: 7, textAlign: align },
    answer: { fontSize: 9, color: '#4a3f35', marginBottom: 5, lineHeight: 1.5, textAlign: align },
    footer: { position: 'absolute' as const, bottom: 20, left: 40, right: 40, textAlign: 'center' as Align, fontSize: 7, color: '#ccc' },
  };
}

function renderAnalysis(text: string, st: ReturnType<typeof styles>, isRtl: boolean) {
  const lines = text.split('\n');
  const elements: ReturnType<typeof createElement>[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const boldMatch = line.match(/^(?:\d+\.\s*)?\*\*(.+?)\*\*\s*[-—:]?\s*(.*)$/);
    if (boldMatch) {
      elements.push(createElement(Text, { key: `ab-${i}`, style: st.analysisBold }, rtl(boldMatch[1], isRtl)));
      if (boldMatch[2]) {
        elements.push(createElement(Text, { key: `at-${i}`, style: st.analysisText }, rtl(boldMatch[2], isRtl)));
      }
    } else {
      const cleaned = line.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1');
      elements.push(createElement(Text, { key: `at-${i}`, style: st.analysisText }, rtl(cleaned, isRtl)));
    }
  }
  return elements;
}

function renderSection(store: StoreSnapshot, t: Translations, analysis: string | null) {
  const isRtl = t.dir === 'rtl';
  const st = styles(isRtl);
  const r = (text: string) => rtl(text, isRtl);
  const today = new Date().toLocaleDateString(t.lang === 'he' ? 'he-IL' : 'en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const reflections = [
    { key: 'experience', config: t.steps.experience },
    { key: 'valuesInAction', config: t.steps.valuesInAction },
    { key: 'decisionMaking', config: t.steps.decisionMaking },
    { key: 'translateToAction', config: t.steps.translateToAction },
    { key: 'closing', config: t.steps.closing },
  ];

  const els: ReturnType<typeof createElement>[] = [];

  els.push(
    createElement(View, { key: 'hdr', style: st.header },
      createElement(Text, { style: st.title }, r(t.app.title)),
      createElement(Text, { style: st.subtitle }, r(store.userName)),
      createElement(Text, { style: st.date }, r(today)),
      createElement(Text, { style: st.langLabel }, t.lang === 'he' ? 'עברית' : 'English')
    )
  );

  els.push(createElement(Text, { key: 'vt', style: st.sectionTitle }, r(t.steps.summary.yourTop5)));

  for (let i = 0; i < store.ranked5.length; i++) {
    const id = store.ranked5[i];
    els.push(
      createElement(View, { key: `vr-${id}`, style: st.valueRow },
        createElement(Text, { style: st.rankBadge }, String(i + 1)),
        createElement(View, { style: { flex: 1 } },
          createElement(Text, { style: st.valueName }, r(getValueName(id, t, store.customValues))),
          store.definitions[id]
            ? createElement(Text, { style: st.valueDef }, r(store.definitions[id]))
            : null
        )
      )
    );
  }

  if (analysis) {
    const aiTitle = t.lang === 'he' ? 'תובנות AI' : 'AI Coaching Insights';
    els.push(createElement(Text, { key: 'ait', style: st.sectionTitle }, r(aiTitle)));
    els.push(...renderAnalysis(analysis, st, isRtl));
  }

  for (const section of reflections) {
    const ans = store.reflections[section.key];
    if (!ans) continue;
    const hasContent = section.config.questions.some((_, i) => ans[i]?.trim());
    if (!hasContent) continue;

    els.push(createElement(Text, { key: `rt-${section.key}`, style: st.sectionTitle }, r(section.config.title)));
    for (let i = 0; i < section.config.questions.length; i++) {
      if (!ans[i]?.trim()) continue;
      els.push(createElement(Text, { key: `q-${section.key}-${i}`, style: st.question }, r(section.config.questions[i])));
      els.push(createElement(Text, { key: `a-${section.key}-${i}`, style: st.answer }, r(ans[i])));
    }
  }

  return els;
}

function PdfDocument({ store }: { store: StoreSnapshot }) {
  const st = styles(false);
  const stHe = styles(true);

  return createElement(Document, null,
    createElement(Page, { size: 'A4', style: st.page, wrap: true },
      ...renderSection(store, enT, store.aiAnalysis?.en || null),
      createElement(Text, { style: st.footer, fixed: true }, 'Values Practice')
    ),
    createElement(Page, { size: 'A4', style: stHe.page, wrap: true },
      ...renderSection(store, heT, store.aiAnalysis?.he || null),
      createElement(Text, { style: stHe.footer, fixed: true }, 'תרגול ערכים')
    )
  );
}

export async function generatePdf(store: StoreSnapshot) {
  const doc = createElement(PdfDocument, { store }) as unknown as React.ReactElement<import('@react-pdf/renderer').DocumentProps>;
  const blob = await pdf(doc).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Values Practice - ${store.userName} - ${new Date().toISOString().slice(0, 10)}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
