import { useState } from 'react';
import type { Semester } from '../../data/semestres';

export type TabId = 'A' | 'B' | 'C';

interface GradeTabsProps {
  theme: 'dark' | 'light';
  activeTab: TabId;
  tabNames: Record<TabId, string>;
  onChange: (tab: TabId) => void;
  onRename: (tab: TabId, name: string) => void;
  onClearTab: () => void;
  semesters: Semester[];
  semester: Semester;
  onSemesterChange: (semesterId: string) => void;
}

const TAB_IDS: TabId[] = ['A', 'B', 'C'];

export function GradeTabs({
  theme,
  activeTab,
  tabNames,
  onChange,
  onRename,
  onClearTab,
  semesters,
  semester,
  onSemesterChange,
}: GradeTabsProps) {
  const isDark = theme === 'dark';
  const [editingTab, setEditingTab] = useState<TabId | null>(null);
  const [draftName, setDraftName] = useState('');
  const [confirmingClear, setConfirmingClear] = useState(false);

  function startEditing(tabId: TabId) {
    setEditingTab(tabId);
    setDraftName(tabNames[tabId]);
  }

  function commitEditing() {
    if (editingTab) {
      const trimmed = draftName.trim();
      onRename(editingTab, trimmed || `Grade ${editingTab}`);
    }
    setEditingTab(null);
  }

  function handleClearClick() {
    if (confirmingClear) {
      onClearTab();
      setConfirmingClear(false);
    } else {
      setConfirmingClear(true);
    }
  }

  const mutedText = isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-neutral-500 hover:text-neutral-800';
  const activeTabClass = isDark ? 'border-neutral-50 text-neutral-50' : 'border-neutral-900 text-neutral-900';
  const borderClass = isDark ? 'border-neutral-800' : 'border-neutral-200';

  return (
    <div
      className={`mb-4 flex flex-col min-[560px]:flex-row min-[560px]:items-end min-[560px]:justify-between min-[560px]:gap-4 min-[560px]:border-b ${borderClass}`}
    >
      <div className={`flex min-w-0 border-b min-[560px]:-mb-px min-[560px]:border-b-0 ${borderClass}`}>
        {TAB_IDS.map((tabId) => {
          const isActive = tabId === activeTab;

          if (editingTab === tabId) {
            return (
              <input
                key={tabId}
                autoFocus
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                onBlur={commitEditing}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') commitEditing();
                  if (event.key === 'Escape') setEditingTab(null);
                }}
                className={`my-1.5 w-28 rounded-lg px-3 py-1.5 text-sm font-medium outline-none ring-2 ring-blue-400 ${
                  isDark ? 'bg-neutral-800 text-white' : 'bg-white text-neutral-900'
                }`}
              />
            );
          }

          return (
            <button
              key={tabId}
              type="button"
              onClick={() => {
                onChange(tabId);
                setConfirmingClear(false);
              }}
              onDoubleClick={() => startEditing(tabId)}
              title="Clique duas vezes pra renomear"
              aria-current={isActive ? 'page' : undefined}
              className={`-mb-px max-w-40 flex-1 truncate border-b-2 px-3 py-3 text-sm transition-colors min-[560px]:mb-0 min-[560px]:min-w-0 min-[560px]:flex-initial min-[560px]:px-4 md:px-6 md:text-base ${
                isActive ? `font-semibold ${activeTabClass}` : `border-transparent ${mutedText}`
              }`}
            >
              {tabNames[tabId]}
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-3 pt-3 text-sm min-[560px]:py-2 xl:gap-4">
        {semesters.length > 1 && (
          <select
            value={semester.id}
            onChange={(event) => onSemesterChange(event.target.value)}
            aria-label="Semestre"
            className={`shrink-0 rounded-lg border px-3 py-2 ${
              isDark ? 'border-neutral-700 bg-neutral-900 text-white' : 'border-neutral-300 bg-white text-neutral-900'
            }`}
          >
            {semesters.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        )}

        {semester.note && (
          <span
            title={semester.note}
            className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-500 min-[560px]:order-first"
          >
            Prévia de turmas
          </span>
        )}

        {confirmingClear ? (
          <span className="ml-auto flex shrink-0 items-center gap-2 min-[560px]:ml-0">
            <span className={isDark ? 'text-neutral-300' : 'text-neutral-700'}>Limpar "{tabNames[activeTab]}"?</span>
            <button
              type="button"
              onClick={handleClearClick}
              className="rounded-md bg-red-500 px-2 py-1 text-xs font-semibold text-white hover:bg-red-400"
            >
              Sim
            </button>
            <button type="button" onClick={() => setConfirmingClear(false)} className={`text-xs font-medium ${mutedText}`}>
              Não
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={handleClearClick}
            title={`Limpar todas as disciplinas de "${tabNames[activeTab]}"`}
            aria-label="Limpar grade ativa"
            className={`ml-auto shrink-0 transition-colors min-[560px]:ml-0 ${mutedText}`}
          >
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}
