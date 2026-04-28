interface ReflectionQuestionProps {
  question: string;
  value: string;
  onChange: (text: string) => void;
  index: number;
}

export function ReflectionQuestion({ question, value, onChange, index }: ReflectionQuestionProps) {
  return (
    <div className="value-card-enter rounded-xl border border-warm-200 bg-white p-4 shadow-sm sm:p-5" style={{ animationDelay: `${index * 80}ms` }}>
      <label className="mb-2 block text-xs font-semibold text-warm-600 sm:mb-3 sm:text-sm">{question}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full resize-none rounded-lg border border-warm-200 bg-warm-50 p-2.5 text-sm text-warm-600 placeholder-warm-300 transition-colors focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200 sm:p-3"
        dir="auto"
      />
    </div>
  );
}
