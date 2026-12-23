import type { SemesterOffer } from '../../types/semester.types';

import oferta20262 from './2026-2.json';
import oferta20271 from './2027-1.json';

export interface Semester {
  id: string;
  label: string;
  offer: SemesterOffer;
}

/**
 * Semestres disponíveis no Montar Grade, do mais antigo pro mais novo.
 * Para atualizar a oferta, substitua o JSON do semestre. Para um semestre novo,
 * crie o JSON (mesmo formato) e acrescente uma entrada aqui.
 *
 * A grade salva identifica a turma por disciplina + código: turma nova leva código
 * novo, e o código de uma turma publicada não muda nem é reaproveitado.
 */
const PUBLISHED_SEMESTERS: Semester[] = [
  { id: '2026-2', label: '2026.2', offer: oferta20262 as SemesterOffer },
  { id: '2027-1', label: '2027.1', offer: oferta20271 as SemesterOffer },
];

const DRAFT_SEMESTERS: Semester[] = import.meta.env.DEV
  ? [
      // { id: '2027-2', label: '2027.2', offer: oferta20272 as SemesterOffer },
    ]
  : [];

export const SEMESTERS: Semester[] = [...PUBLISHED_SEMESTERS, ...DRAFT_SEMESTERS];

export const DEFAULT_SEMESTER_ID = SEMESTERS[SEMESTERS.length - 1].id;

/** Semestre que recebe as grades salvas antes de existir a separação por semestre. */
export const LEGACY_SEMESTER_ID = '2026-2';

export function findSemester(id: string): Semester {
  return SEMESTERS.find((semester) => semester.id === id) ?? SEMESTERS[SEMESTERS.length - 1];
}
