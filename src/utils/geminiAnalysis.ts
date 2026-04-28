import type { Translations } from '../i18n/types';
import { en as enTranslations } from '../i18n/en';
import { he as heTranslations } from '../i18n/he';

interface StoreData {
  userName: string;
  ranked5: string[];
  definitions: Record<string, string>;
  reflections: Record<string, Record<number, string>>;
  customValues: { id: string; name_en: string; name_he: string; desc_en: string; desc_he: string }[];
}

function getValueName(id: string, t: Translations, customValues: StoreData['customValues']) {
  const standard = t.values.find((v) => v.id === id);
  if (standard) return standard.name;
  const custom = customValues.find((cv) => cv.id === id);
  if (custom) return t.lang === 'he' ? custom.name_he : custom.name_en;
  return id;
}

function buildPrompt(store: StoreData): string {
  const enValues = store.ranked5
    .map((id, i) => {
      const name = getValueName(id, enTranslations, store.customValues);
      const def = store.definitions[id] || '';
      return `#${i + 1}: ${name}${def ? ` — "${def}"` : ''}`;
    })
    .join('\n');

  const heValues = store.ranked5
    .map((id, i) => {
      const name = getValueName(id, heTranslations, store.customValues);
      const def = store.definitions[id] || '';
      return `#${i + 1}: ${name}${def ? ` — "${def}"` : ''}`;
    })
    .join('\n');

  const reflectionSections = [
    { key: 'experience', en: enTranslations.steps.experience, he: heTranslations.steps.experience },
    { key: 'valuesInAction', en: enTranslations.steps.valuesInAction, he: heTranslations.steps.valuesInAction },
    { key: 'decisionMaking', en: enTranslations.steps.decisionMaking, he: heTranslations.steps.decisionMaking },
    { key: 'translateToAction', en: enTranslations.steps.translateToAction, he: heTranslations.steps.translateToAction },
    { key: 'closing', en: enTranslations.steps.closing, he: heTranslations.steps.closing },
  ];

  let reflectionsText = '';
  for (const section of reflectionSections) {
    const answers = store.reflections[section.key];
    if (!answers) continue;
    reflectionsText += `\n### ${section.en.title} / ${section.he.title}\n`;
    for (let i = 0; i < section.en.questions.length; i++) {
      if (answers[i]?.trim()) {
        reflectionsText += `Q: ${section.en.questions[i]}\nA: ${answers[i]}\n\n`;
      }
    }
  }

  return `You are a world-class values-based leadership coach, combining the philosophy of Simon Sinek ("Start With Why"), Brené Brown (vulnerability and courage), and Viktor Frankl (meaning and purpose). You are warm, direct, and insightful.

A person named ${store.userName} has just completed a values clarification exercise. They selected and ranked their top 5 values out of 62 options, defined what each value means in their life, and reflected on alignment and action.

Here is their complete practice:

## Top 5 Values (Ranked)
English: 
${enValues}

Hebrew:
${heValues}

## Reflections
${reflectionsText}

---

You MUST provide your analysis in TWO languages, clearly separated by the exact markers shown below. First in English, then in Hebrew. Both sections should contain the SAME analysis, just in different languages.

Structure each language section as follows:
1. **Pattern Recognition** — What themes emerge from their value choices and reflections?
2. **The "Why" Behind the Values** — Based on Simon Sinek's framework, what is this person's deeper purpose?
3. **Alignment Check** — Where are they most aligned? Where are the gaps?
4. **Tensions & Trade-offs** — Inherent tensions between values and how they show up in decisions
5. **Blind Spots** — What they might be overlooking
6. **Actionable Insights** — 3 specific recommendations for the next 30 days
7. **A Personal Note** — A short heartfelt message directly to them

Use their name. Reference specific things they wrote. Be genuine, not generic.

Format your response EXACTLY like this:

=== ENGLISH ===
[Full analysis in English here]

=== HEBREW ===
[Full analysis in Hebrew here - same content, naturally written in Hebrew, not a machine translation]`;
}

export function parseBilingualResponse(text: string): { en: string; he: string } {
  const enMarker = '=== ENGLISH ===';
  const heMarker = '=== HEBREW ===';

  const enIdx = text.indexOf(enMarker);
  const heIdx = text.indexOf(heMarker);

  if (enIdx === -1 || heIdx === -1) {
    return { en: text, he: text };
  }

  const enText = text.substring(enIdx + enMarker.length, heIdx).trim();
  const heText = text.substring(heIdx + heMarker.length).trim();

  return { en: enText, he: heText };
}

export async function analyzeWithGemini(
  store: StoreData,
  onChunk: (text: string) => void
): Promise<{ en: string; he: string }> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key not set. Add VITE_GEMINI_API_KEY to your .env file');
  }

  const prompt = buildPrompt(store);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 8192,
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error: ${response.status} — ${err}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') continue;

      try {
        const parsed = JSON.parse(data);
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          fullText += text;
          onChunk(fullText);
        }
      } catch {
        // skip malformed SSE chunks
      }
    }
  }

  return parseBilingualResponse(fullText);
}
