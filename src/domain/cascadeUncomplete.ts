/**
 * Ao desmarcar disciplinas, desmarca também as concluídas que dependem delas,
 * direta ou indiretamente (ex.: desmarcar Prog I desmarca Prog II e o que Prog II destrava).
 *
 * Só olha pra quem depende do que foi desmarcado agora: uma disciplina concluída
 * por cima do pré-requisito ("Concluir mesmo assim") e sem relação com a mudança fica como está.
 */
export function cascadeUncomplete(
  idsToUncomplete: string[],
  completedIds: string[],
  getPreRequisites: (id: string) => string[],
): { completedIds: string[]; alsoUncompleted: string[] } {
  const removed = new Set(idsToUncomplete);
  const alsoUncompleted: string[] = [];

  let changed = true;
  while (changed) {
    changed = false;
    for (const id of completedIds) {
      if (removed.has(id)) continue;
      if (getPreRequisites(id).some((reqId) => removed.has(reqId))) {
        removed.add(id);
        alsoUncompleted.push(id);
        changed = true;
      }
    }
  }

  return {
    completedIds: completedIds.filter((id) => !removed.has(id)),
    alsoUncompleted,
  };
}
