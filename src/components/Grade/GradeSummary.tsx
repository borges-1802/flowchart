import { useMemo } from 'react';
import type { DisciplineOption } from '../../domain/buildDisciplineOptions';
import { computeGradeStats } from '../../domain/gradeStats';

interface GradeSummaryProps {
  theme: 'dark' | 'light';
  credits: number;
  hoursPerWeek: number;
  placedOptions: DisciplineOption[];
  /** Nomes das disciplinas que passam a ficar liberadas se a grade for aprovada. */
  unlockedNames: string[];
}

interface KpiProps {
  label: string;
  value: string;
  detail?: string;
  warn?: boolean;
  isDark: boolean;
}

function Kpi({ label, value, detail, warn, isDark }: KpiProps) {
  const detailColor = warn
    ? isDark
      ? 'text-amber-400'
      : 'text-amber-700'
    : isDark
      ? 'text-neutral-400'
      : 'text-neutral-600';

  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-neutral-500">{label}</p>
      <p className="text-xl font-bold">{value}</p>
      {detail && <p className={`text-xs ${detailColor}`}>{detail}</p>}
    </div>
  );
}

const MIN_CREDITS = 6;
const MAX_CREDITS = 32;

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function GradeSummary({ theme, credits, hoursPerWeek, placedOptions, unlockedNames }: GradeSummaryProps) {
  const isDark = theme === 'dark';
  const stats = useMemo(() => computeGradeStats(placedOptions), [placedOptions]);
  const hasSchedule = stats.daysWithClass.length > 0;

  const creditsDetail =
    credits === 0
      ? undefined
      : credits < MIN_CREDITS
        ? `Menos de ${MIN_CREDITS} créditos`
        : credits > MAX_CREDITS
          ? `Mais de ${MAX_CREDITS} créditos`
          : undefined;

  const freeDaysDetail = !hasSchedule
    ? undefined
    : stats.freeDays.length === 0
      ? 'Sem dia livre'
      : `Livre: ${stats.freeDays.join(', ')}`;

  return (
    <div className={`mt-4 grid grid-cols-2 gap-4 rounded-xl p-4 sm:grid-cols-3 ${isDark ? 'bg-neutral-900' : 'bg-neutral-100'}`}>
      <Kpi
        label="Créditos na grade"
        value={String(credits)}
        detail={creditsDetail}
        warn={credits > 0 && (credits < MIN_CREDITS || credits > MAX_CREDITS)}
        isDark={isDark}
      />
      <Kpi label="Horas/semana" value={`${hoursPerWeek}h`} isDark={isDark} />
      <Kpi
        label="Disciplinas encaixadas"
        value={String(placedOptions.length)}
        detail={
          placedOptions.length > 0
            ? `${plural(stats.mandatoryCount, 'obrigatória', 'obrigatórias')} e ${plural(stats.electiveCount, 'eletiva', 'eletivas')}`
            : undefined
        }
        isDark={isDark}
      />
      <Kpi
        label="Dias com aula"
        value={`${stats.daysWithClass.length}/5`}
        detail={freeDaysDetail}
        isDark={isDark}
      />
      <Kpi
        label="Destrava"
        value={String(unlockedNames.length)}
        detail={
          unlockedNames.length === 0
            ? placedOptions.length > 0
              ? 'Nenhuma'
              : undefined
            : `${unlockedNames.slice(0, 3).join(', ')}${unlockedNames.length > 3 ? ` +${unlockedNames.length - 3}` : ''}`
        }
        isDark={isDark}
      />
      <Kpi
        label="Dia mais cheio"
        value={stats.busiestDay ? stats.busiestDay.day : '—'}
        detail={stats.busiestDay ? `${stats.busiestDay.hours}h de aula` : undefined}
        isDark={isDark}
      />
    </div>
  );
}
