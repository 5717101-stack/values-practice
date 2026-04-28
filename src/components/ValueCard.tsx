interface ValueCardProps {
  name: string;
  description: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function ValueCard({ name, description, selected, onClick, disabled }: ValueCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        value-card-enter group rounded-lg border-2 p-2.5 text-start transition-all duration-200 sm:rounded-xl sm:p-3
        ${
          selected
            ? 'border-sage-400 bg-sage-50 shadow-md ring-1 ring-sage-300'
            : disabled
              ? 'cursor-not-allowed border-warm-200 bg-warm-100/50 opacity-50'
              : 'border-warm-200 bg-white hover:border-sage-300 hover:shadow-sm active:scale-[0.98]'
        }
      `}
    >
      <div className={`text-xs font-semibold sm:text-sm ${selected ? 'text-sage-600' : 'text-warm-600'}`}>
        {name}
      </div>
      <div className={`mt-0.5 text-[10px] leading-tight sm:text-xs ${selected ? 'text-sage-500' : 'text-warm-400'}`}>
        {description}
      </div>
    </button>
  );
}
