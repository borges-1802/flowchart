import { Grid3x3, LayoutGrid } from 'lucide-react';

export type MobileView = 'padrao' | 'classic';

interface ViewToggleProps {
  value: MobileView;
  onChange: (value: MobileView) => void;
  theme: 'dark' | 'light';
}

const options: { value: MobileView; label: string; Icon: typeof LayoutGrid }[] = [
  { value: 'padrao', label: 'Padrão', Icon: LayoutGrid },
  { value: 'classic', label: 'Classic', Icon: Grid3x3 },
];

/** Alternador de visualização do fluxograma no celular (mesmo estilo do PT | EN). */
export function ViewToggle({ value, onChange, theme }: ViewToggleProps) {
  const isDark = theme === 'dark';

  return (
    <div
      role="radiogroup"
      aria-label="Visualização do fluxograma"
      className={`inline-flex rounded-xl p-1 ${isDark ? 'bg-neutral-900' : 'bg-neutral-200'}`}
    >
      {options.map(({ value: optionValue, label, Icon }) => {
        const isActive = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            title={label}
            onClick={() => onChange(optionValue)}
            className={`flex items-center rounded-lg px-3 py-2 transition-colors ${
              isActive
                ? isDark
                  ? 'bg-neutral-100 text-neutral-900'
                  : 'bg-white text-neutral-900 shadow-sm'
                : isDark
                  ? 'text-neutral-300 hover:text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
