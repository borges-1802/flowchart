import { fallbackEntry, type DisciplineOption } from './buildDisciplineOptions';
import { normalizeSlots } from './scheduleGrid';
import { turmaOptionIds } from './turmaIds';
import type { OfferSubject } from '../types/semester.types';

export interface PpgiSubject {
  id: string;
  name: string;
  shortName: string;
  credits: number;
}

export interface PpgiTurma {
  code: string;
  teacher: string;
  slots: { day: string; time: string }[];
}

export interface PpgiSchedule {
  subjectId: string;
  program: 'mestrado' | 'doutorado';
  area: string;
  hours: number;
  turmas: PpgiTurma[];
}

export function buildPpgiOptions(
  subjects: PpgiSubject[],
  schedules: PpgiSchedule[],
  materias: OfferSubject[] = [],
): DisciplineOption[] {
  const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
  const options: DisciplineOption[] = [];

  for (const schedule of schedules) {
    const subject =
      subjectById.get(schedule.subjectId) ?? fallbackEntry(materias, schedule.subjectId, schedule.hours);
    if (!subject) continue;

    const ids = turmaOptionIds(schedule.subjectId, schedule.turmas);
    schedule.turmas.forEach((turma, index) => {
      options.push({
        id: ids[index],
        subjectId: schedule.subjectId,
        name: subject.name,
        shortName: subject.shortName,
        period: -1,
        hours: schedule.hours,
        credits: subject.credits,
        turmaCode: turma.code,
        teacher: turma.teacher,
        slots: normalizeSlots(turma.slots),
        program: schedule.program,
        area: schedule.area,
      });
    });
  }

  return options;
}