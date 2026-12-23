import type { SemesterOffer } from '../types/semester.types';
import { gradeStorageKey, type TabsState } from './gradeTabs';

/**
 * Id de cada turma de uma disciplina: `disciplina-turma`, sem depender da posição na lista,
 * pra grade salva não se perder quando turmas entram, saem ou mudam de ordem no JSON.
 * Se o mesmo código se repetir na disciplina, as repetições ganham `~2`, `~3`...
 */
export function turmaOptionIds(subjectId: string, turmas: { code: string }[]): string[] {
  const seen = new Map<string, number>();
  return turmas.map(({ code }) => {
    const count = (seen.get(code) ?? 0) + 1;
    seen.set(code, count);
    const id = `${subjectId}-${code}`;
    return count === 1 ? id : `${id}~${count}`;
  });
}

/** Converte os ids antigos (`disciplina-turma-posição`) das grades já salvas de um semestre. */
export function migratePositionalTurmaIds(semesterId: string, offer: SemesterOffer): void {
  const validIds = new Set<string>();
  const byOldId = new Map<string, string>();
  for (const { subjectId, turmas } of [...offer.turmas, ...offer.ppgiTurmas]) {
    turmaOptionIds(subjectId, turmas).forEach((id, index) => {
      validIds.add(id);
      byOldId.set(`${subjectId}-${turmas[index].code}-${index}`, id);
    });
  }

  function toStableId(savedId: string): string {
    const known = byOldId.get(savedId);
    if (known) return known;
    // A turma mudou de posição desde que a grade foi salva: ignora o número do fim
    const withoutPosition = savedId.replace(/-\d+$/, '');
    return validIds.has(withoutPosition) ? withoutPosition : savedId;
  }

  try {
    const key = gradeStorageKey(semesterId, 'tabs');
    const stored = localStorage.getItem(key);
    if (stored === null) return;

    const tabs = JSON.parse(stored) as TabsState;
    for (const tab of Object.values(tabs)) {
      tab.placedIds = [...new Set(tab.placedIds.map((id) => (validIds.has(id) ? id : toStableId(id))))];
    }
    localStorage.setItem(key, JSON.stringify(tabs));
  } catch {
    // localStorage indisponível ou com dado inválido: segue sem migrar
  }
}
