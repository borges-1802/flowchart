import type { DisciplineOption } from './buildDisciplineOptions';
import { DAYS, TIME_BLOCKS } from './scheduleGrid';

type Day = (typeof DAYS)[number];

export interface GradeStats {
  /** Disciplinas do catálogo obrigatório (período 1 a 8). */
  mandatoryCount: number;
  /** Eletivas do curso, livres criadas pelo usuário e PPGI. */
  electiveCount: number;
  daysWithClass: Day[];
  freeDays: Day[];
  /** Dia com mais horas de aula, ou null se a grade não tem horário. */
  busiestDay: { day: Day; hours: number } | null;
}

const HOURS_PER_BLOCK = 2;

export function computeGradeStats(placedOptions: DisciplineOption[]): GradeStats {
  const blocksByDay = new Map<Day, Set<number>>();

  for (const option of placedOptions) {
    for (const slot of option.slots) {
      const day = DAYS.find((item) => item === slot.day);
      const blockIndex = TIME_BLOCKS.findIndex((item) => item === slot.time);
      if (!day || blockIndex === -1) continue;
      const blocks = blocksByDay.get(day) ?? new Set<number>();
      blocks.add(blockIndex);
      blocksByDay.set(day, blocks);
    }
  }

  let busiestDay: GradeStats['busiestDay'] = null;
  for (const [day, blocks] of blocksByDay) {
    const hours = blocks.size * HOURS_PER_BLOCK;
    if (!busiestDay || hours > busiestDay.hours) busiestDay = { day, hours };
  }

  const mandatoryCount = placedOptions.filter((option) => option.period > 0).length;

  return {
    mandatoryCount,
    electiveCount: placedOptions.length - mandatoryCount,
    daysWithClass: DAYS.filter((day) => blocksByDay.has(day)),
    freeDays: DAYS.filter((day) => !blocksByDay.has(day)),
    busiestDay,
  };
}
