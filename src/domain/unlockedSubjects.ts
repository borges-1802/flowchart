import type { FlowchartProgress } from './planningStatus';

/**
 * Disciplinas que passam a ter todos os pré-requisitos cumpridos se o aluno for aprovado em tudo
 * que está na grade. Considera o que já foi concluído e o que está sendo cursado agora (que vale
 * como aprovado pro próximo semestre). Fica de fora o que já foi feito, está em curso ou está na grade.
 */
export function findUnlockedSubjects(
  placedSubjectIds: Set<string>,
  preRequisitesById: Map<string, string[]>,
  progress: FlowchartProgress,
): string[] {
  const isDone = (id: string) => progress.completedIds.has(id) || progress.inProgressIds.has(id);
  const unlocked: string[] = [];

  for (const [subjectId, preRequisites] of preRequisitesById) {
    if (isDone(subjectId) || placedSubjectIds.has(subjectId)) continue;
    if (preRequisites.every(isDone)) continue; // já estava liberada antes desta grade
    if (preRequisites.every((id) => isDone(id) || placedSubjectIds.has(id))) unlocked.push(subjectId);
  }

  return unlocked;
}
