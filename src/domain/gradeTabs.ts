export interface TabData {
  placedIds: string[];
  colorAssignments: Record<string, number>;
}

export type TabId = 'A' | 'B' | 'C';
export type TabsState = Record<TabId, TabData>;

function emptyTab(): TabData {
  return { placedIds: [], colorAssignments: {} };
}

export function emptyTabsState(): TabsState {
  return { A: emptyTab(), B: emptyTab(), C: emptyTab() };
}

const GRADE_STORAGE_NAMES = ['tabs', 'activeTab', 'tabNames', 'customElectives'] as const;
type GradeStorageName = (typeof GRADE_STORAGE_NAMES)[number];

/** Chave do localStorage de um dado do Montar Grade, separada por semestre. */
export function gradeStorageKey(semesterId: string, name: GradeStorageName): string {
  return `grade:${semesterId}:${name}`;
}

/**
 * Antes do seletor de semestre, as grades ficavam em `grade:tabs`, `grade:tabNames` etc.
 * Move esses dados pro semestre em que foram montados, sem sobrescrever nada que já exista.
 */
export function migrateLegacyGradeStorage(legacySemesterId: string): void {
  try {
    for (const name of GRADE_STORAGE_NAMES) {
      const legacyKey = `grade:${name}`;
      const value = localStorage.getItem(legacyKey);
      if (value === null) continue;

      const targetKey = gradeStorageKey(legacySemesterId, name);
      if (localStorage.getItem(targetKey) === null) {
        localStorage.setItem(targetKey, value);
      }
      localStorage.removeItem(legacyKey);
    }

    const tabsKey = gradeStorageKey(legacySemesterId, 'tabs');
    if (localStorage.getItem('grade:placedIds') !== null && localStorage.getItem(tabsKey) === null) {
      localStorage.setItem(tabsKey, JSON.stringify(getMigratedTabsState()));
    }
  } catch {
    // localStorage indisponível: segue sem migrar
  }
}

export function getMigratedTabsState(): TabsState {
  try {
    const oldPlacedIds = localStorage.getItem('grade:placedIds');
    const oldColorAssignments = localStorage.getItem('grade:colorAssignments');

    if (!oldPlacedIds && !oldColorAssignments) {
      return emptyTabsState();
    }

    const placedIds: string[] = oldPlacedIds ? JSON.parse(oldPlacedIds) : [];
    const colorAssignments: Record<string, number> = oldColorAssignments ? JSON.parse(oldColorAssignments) : {};

    localStorage.removeItem('grade:placedIds');
    localStorage.removeItem('grade:colorAssignments');

    return { A: { placedIds, colorAssignments }, B: emptyTab(), C: emptyTab() };
  } catch {
    return emptyTabsState();
  }
}