/**
 * Situação de uma disciplina pro planejamento do próximo semestre, a partir do que
 * foi marcado no fluxograma.
 *
 * - concluida: já marcada como concluída.
 * - cursando: marcada como cursando agora.
 * - liberada: todos os pré-requisitos concluídos.
 * - liberada-se-passar: os pré-requisitos que faltam estão sendo cursados agora.
 * - bloqueada: falta pré-requisito que nem foi concluído nem está sendo cursado.
 */
export type PlanningStatus = 'concluida' | 'cursando' | 'liberada' | 'liberada-se-passar' | 'bloqueada';

export interface FlowchartProgress {
  completedIds: Set<string>;
  inProgressIds: Set<string>;
}

export interface PlanningInfo {
  status: PlanningStatus;
  /** Pré-requisitos ainda não concluídos (inclui os que estão sendo cursados). */
  missing: string[];
}

function readIds(key: string): string[] {
  try {
    const stored = localStorage.getItem(key);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** Lê o progresso salvo pelo fluxograma (mesmas chaves que a página do fluxograma usa). */
export function readFlowchartProgress(): FlowchartProgress {
  return {
    completedIds: new Set(readIds('flowchart:completedIds')),
    inProgressIds: new Set(readIds('flowchart:inProgressIds')),
  };
}

export function hasAnyProgress(progress: FlowchartProgress): boolean {
  return progress.completedIds.size > 0 || progress.inProgressIds.size > 0;
}

export function getPlanningInfo(subjectId: string, preRequisites: string[], progress: FlowchartProgress): PlanningInfo {
  const missing = preRequisites.filter((id) => !progress.completedIds.has(id));

  if (progress.completedIds.has(subjectId)) return { status: 'concluida', missing };
  if (progress.inProgressIds.has(subjectId)) return { status: 'cursando', missing };
  if (missing.length === 0) return { status: 'liberada', missing };
  if (missing.every((id) => progress.inProgressIds.has(id))) return { status: 'liberada-se-passar', missing };
  return { status: 'bloqueada', missing };
}

/** O que entra no filtro "Só o que posso cursar". */
export function canTakeNext(status: PlanningStatus): boolean {
  return status === 'liberada' || status === 'liberada-se-passar';
}
