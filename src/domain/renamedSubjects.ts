/** Códigos de disciplina que mudaram: antigo → novo. */
const RENAMED_SUBJECTS: Record<string, string> = {
  ICP359: 'ICP101',
};

function renameId(id: string): string {
  return RENAMED_SUBJECTS[id] ?? id;
}

function updateStoredJson<T>(key: string, update: (value: T) => T): void {
  const stored = localStorage.getItem(key);
  if (stored === null) return;
  localStorage.setItem(key, JSON.stringify(update(JSON.parse(stored) as T)));
}

/** Atualiza o progresso salvo no fluxograma pra usar os códigos novos. */
export function migrateRenamedSubjects(): void {
  try {
    for (const key of ['flowchart:completedIds', 'flowchart:inProgressIds']) {
      updateStoredJson<string[]>(key, (ids) => [...new Set(ids.map(renameId))]);
    }

    updateStoredJson<Record<string, { id: string; name: string; shortName: string }>>(
      'flowchart:selectedElectives',
      (selected) =>
        Object.fromEntries(
          Object.entries(selected).map(([slotId, elective]) => [slotId, { ...elective, id: renameId(elective.id) }]),
        ),
    );
  } catch {
    // localStorage indisponível ou com dado inválido: segue sem migrar
  }
}

/** As vagas guardam uma cópia do nome da eletiva; atualiza com o nome atual do catálogo. */
export function syncSelectedElectiveNames(catalog: { id: string; name: string; shortName: string }[]): void {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  try {
    updateStoredJson<Record<string, { id: string; name: string; shortName: string }>>(
      'flowchart:selectedElectives',
      (selected) =>
        Object.fromEntries(
          Object.entries(selected).map(([slotId, elective]) => {
            const current = byId.get(elective.id);
            return [slotId, current ? { ...elective, name: current.name, shortName: current.shortName } : elective];
          }),
        ),
    );
  } catch {
    // localStorage indisponível ou com dado inválido: segue sem atualizar
  }
}
