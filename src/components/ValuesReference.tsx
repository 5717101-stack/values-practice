import { useState } from 'react';
import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';

export function ValuesReference() {
  const { t } = useI18n();
  const { ranked5, customValues } = useValuesStore();
  const [collapsed, setCollapsed] = useState(false);

  if (ranked5.length === 0) return null;

  function getValueName(id: string) {
    const standard = t.values.find((v) => v.id === id);
    if (standard) return standard.name;
    const custom = customValues.find((cv) => cv.id === id);
    if (custom) return t.lang === 'he' ? custom.name_he : custom.name_en;
    return id;
  }

  return (
    <div className="mb-4 rounded-xl border border-sage-200 bg-sage-50/70 shadow-sm sm:mb-6">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full items-center justify-between p-3 text-start sm:p-4"
      >
        <span className="text-xs font-semibold text-sage-600 sm:text-sm">
          {t.steps.summary.yourTop5}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`text-sage-400 transition-transform sm:h-4 sm:w-4 ${collapsed ? '' : 'rotate-180'}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {!collapsed && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-3 sm:gap-2 sm:px-4 sm:pb-4">
          {ranked5.map((id, index) => (
            <div
              key={id}
              className="flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs shadow-sm border border-sage-200 sm:gap-1.5 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm"
            >
              <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-sage-500 text-[8px] font-bold text-white sm:h-5 sm:w-5 sm:text-[10px]">
                {index + 1}
              </span>
              <span className="font-medium text-warm-600">{getValueName(id)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
