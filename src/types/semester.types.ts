import type { SubjectSchedule } from './turma.types';
import type { PpgiSchedule } from '../domain/buildPpgiOptions';

/** Disciplina como vem na planilha de oferta; usada quando ela não está no catálogo fixo. */
export interface OfferSubject {
  id: string;
  name: string;
  shortName: string;
  credits: number | null;
  teachers?: string;
  schedule?: string;
}

export interface SemesterOffer {
  materias: OfferSubject[];
  turmas: SubjectSchedule[];
  ppgiTurmas: PpgiSchedule[];
}
