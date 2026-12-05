import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { DisciplineOption } from '../../domain/buildDisciplineOptions';
import { canTakeNext, type PlanningInfo } from '../../domain/planningStatus';
import { isCustomOptionId, type CustomElective } from '../../domain/customElectives';
import { DisciplineListItem } from './DisciplineListItem';
import { CustomElectiveForm } from './CustomElectiveForm';

export type PeriodFilter = number | 'all' | 'eletiva' | 'ppgi-mestrado' | 'ppgi-doutorado' | 'livre';

interface DisciplineListProps {
  theme: 'dark' | 'light';
  options: DisciplineOption[];
  periods: number[];
  hasElectives: boolean;
  hasPpgiMestrado: boolean;
  hasPpgiDoutorado: boolean;
  selectedPeriod: PeriodFilter;
  onPeriodChange: (period: PeriodFilter) => void;
  armedId: string | null;
  placedIds: Set<string>;
  colorAssignments: Record<string, number>;
  onItemClick: (option: DisciplineOption) => void;
  onRemove: (optionId: string) => void;
  onCreateCustom: (elective: CustomElective) => void;
  onDeleteCustom: (optionId: string) => void;
  /** Há progresso marcado no fluxograma pra mostrar a situação de cada disciplina. */
  showPlanning: boolean;
  planningBySubject: Map<string, PlanningInfo>;
  shortNameById: Map<string, string>;
  onlyCanTake: boolean;
  onOnlyCanTakeChange: (value: boolean) => void;
}

export function DisciplineList({
  theme,
  options,
  periods,
  hasElectives,
  hasPpgiMestrado,
  hasPpgiDoutorado,
  selectedPeriod,
  onPeriodChange,
  armedId,
  placedIds,
  colorAssignments,
  onItemClick,
  onRemove,
  onCreateCustom,
  onDeleteCustom,
  showPlanning,
  planningBySubject,
  shortNameById,
  onlyCanTake,
  onOnlyCanTakeChange,
}: DisciplineListProps) {
  const isDark = theme === 'dark';
  const [query, setQuery] = useState('');

  const periodFiltered =
    selectedPeriod === 'all'
      ? options
      : selectedPeriod === 'eletiva'
        ? options.filter((option) => option.period === 0)
        : selectedPeriod === 'ppgi-mestrado'
          ? options.filter((option) => option.period === -1 && option.program === 'mestrado')
          : selectedPeriod === 'ppgi-doutorado'
            ? options.filter((option) => option.period === -1 && option.program === 'doutorado')
            : selectedPeriod === 'livre'
              ? options.filter((option) => option.period === -2)
              : options.filter((option) => option.period === selectedPeriod);

  const trimmedQuery = query.trim().toLowerCase();
  const queryFiltered =
    trimmedQuery.length > 0
      ? periodFiltered.filter(
          (option) =>
            option.name.toLowerCase().includes(trimmedQuery) ||
            option.shortName.toLowerCase().includes(trimmedQuery) ||
            option.subjectId.toLowerCase().includes(trimmedQuery),
        )
      : periodFiltered;

  // Disciplinas sem situação conhecida (PPGI, eletivas livres) e as já encaixadas continuam visíveis.
  const filteredOptions =
    showPlanning && onlyCanTake
      ? queryFiltered.filter((option) => {
          const planning = planningBySubject.get(option.subjectId);
          return !planning || canTakeNext(planning.status) || placedIds.has(option.id);
        })
      : queryFiltered;

  const hasCustom = options.some((option) => option.period === -2);

  return (
    <div className="flex h-full flex-col">
      <p className={`mb-2 text-xs font-semibold uppercase tracking-wide ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
        Disciplinas
      </p>

      <CustomElectiveForm theme={theme} onCreate={onCreateCustom} />

      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar por nome ou código..."
        className={`mb-2 rounded-lg border px-3 py-2 text-sm ${
          isDark
            ? 'border-neutral-700 bg-neutral-800 text-white placeholder:text-neutral-500'
            : 'border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400'
        }`}
      />

      <select
        value={selectedPeriod}
        onChange={(event) => {
          const value = event.target.value;
          onPeriodChange(
            value === 'all' || value === 'eletiva' || value === 'ppgi-mestrado' || value === 'ppgi-doutorado' || value === 'livre'
              ? value
              : Number(value),
          );
        }}
        className={`mb-3 rounded-lg border px-3 py-2 text-sm ${
          isDark ? 'border-neutral-700 bg-neutral-800 text-white' : 'border-neutral-300 bg-white text-neutral-900'
        }`}
      >
        <option value="all">Todos os períodos</option>
        {periods.map((period) => (
          <option key={period} value={period}>
            {period}º período
          </option>
        ))}
        {hasElectives && <option value="eletiva">Eletivas</option>}
        {hasPpgiMestrado && <option value="ppgi-mestrado">PPGI - Mestrado</option>}
        {hasPpgiDoutorado && <option value="ppgi-doutorado">PPGI - Doutorado</option>}
        {hasCustom && <option value="livre">Livre (criadas)</option>}
      </select>

      {showPlanning ? (
        <label className={`mb-3 flex cursor-pointer items-center gap-2 text-sm ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
          <input
            type="checkbox"
            checked={onlyCanTake}
            onChange={(event) => onOnlyCanTakeChange(event.target.checked)}
            className="h-4 w-4 accent-red-400"
          />
          Só o que posso cursar
        </label>
      ) : (
        <p className={`mb-3 text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-500'}`}>
          Marque no{' '}
          <Link to="/" className="underline underline-offset-2">
            fluxograma
          </Link>{' '}
          o que já cursou pra ver aqui o que está liberado.
        </p>
      )}

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {filteredOptions.map((option) => (
          <DisciplineListItem
            key={option.id}
            theme={theme}
            option={option}
            isArmed={armedId === option.id}
            isPlaced={placedIds.has(option.id)}
            isCustom={isCustomOptionId(option.subjectId)}
            colorIndex={colorAssignments[option.subjectId]}
            onClick={() => onItemClick(option)}
            onRemove={() => onRemove(option.id)}
            onDelete={() => onDeleteCustom(option.id)}
            planning={showPlanning ? planningBySubject.get(option.subjectId) : undefined}
            shortNameById={shortNameById}
          />
        ))}
        {filteredOptions.length === 0 && (
          <p className={`px-3 py-4 text-center text-sm ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
            Nenhuma disciplina encontrada.
          </p>
        )}
      </div>
    </div>
  );
}