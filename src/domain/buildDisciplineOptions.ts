import type { Subject } from '../types/subject.types';
import { normalizeSlots } from './scheduleGrid';
import { turmaOptionIds } from './turmaIds';
import type { SubjectSchedule } from '../types/turma.types';
import type { ElectiveOption } from '../types/electiveOption.types';
import type { OfferSubject } from '../types/semester.types';

export interface DisciplineOption {
  id: string;
  subjectId: string;
  name: string;
  shortName: string;
  period: number;
  hours: number;
  credits: number;
  turmaCode: string;
  teacher: string;
  slots: { day: string; time: string }[];
  program?: 'mestrado' | 'doutorado';
  area?: string;
}

interface CatalogEntry {
  name: string;
  shortName: string;
  credits: number;
}

/**
 * Disciplinas da oferta que não estão no catálogo fixo (subjects/electives/ppgiSubjects)
 * entram com os dados da própria planilha. Sem créditos informados, usa a carga horária.
 */
export function fallbackEntry(materias: OfferSubject[], subjectId: string, hours: number): CatalogEntry | undefined {
  const materia = materias.find((item) => item.id === subjectId);
  if (!materia) return undefined;
  return { name: materia.name, shortName: materia.shortName, credits: materia.credits ?? hours };
}

export function buildDisciplineOptions(
  subjects: Subject[],
  electives: ElectiveOption[],
  schedules: SubjectSchedule[],
  materias: OfferSubject[] = [],
): DisciplineOption[] {
  const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
  const electiveById = new Map(electives.map((elective) => [elective.id, elective]));
  const options: DisciplineOption[] = [];

  for (const schedule of schedules) {
    const source: CatalogEntry | undefined =
      subjectById.get(schedule.subjectId) ??
      electiveById.get(schedule.subjectId) ??
      fallbackEntry(materias, schedule.subjectId, schedule.hours);
    if (!source) continue;

    const ids = turmaOptionIds(schedule.subjectId, schedule.turmas);
    schedule.turmas.forEach((turma, index) => {
      options.push({
        id: ids[index],
        subjectId: schedule.subjectId,
        name: source.name,
        shortName: source.shortName,
        period: schedule.period,
        hours: schedule.hours,
        credits: source.credits,
        turmaCode: turma.code,
        teacher: turma.teacher,
        slots: normalizeSlots(turma.slots),
      });
    });
  }

  return options;
}