import { useEffect, useMemo, useRef, useState } from 'react';

import { Header } from '../components/Header';
import { DisciplineList } from '../components/Grade/DisciplineList';
import { ScheduleGrid } from '../components/Grade/ScheduleGrid';
import { GradeSummary } from '../components/Grade/GradeSummary';
import { GradeTabs } from '../components/Grade/GradeTabs';

import { usePersistedState } from '../hooks/usePersistedState';

import { buildDisciplineOptions, type DisciplineOption } from '../domain/buildDisciplineOptions';
import { buildPpgiOptions, type PpgiSubject, type PpgiSchedule } from '../domain/buildPpgiOptions';
import { buildCustomOptions, getNextTimeBlock, type CustomElective } from '../domain/customElectives';
import { hasConflict, isSameSubjectAlreadyPlaced, getOptionAt } from '../domain/scheduleGrid';
import { pickRandomColorIndex } from '../domain/subjectColor';
import {
  emptyTabsState,
  getMigratedTabsState,
  gradeStorageKey,
  migrateLegacyGradeStorage,
  type TabId,
  type TabData,
  type TabsState,
} from '../domain/gradeTabs';
import { migratePositionalTurmaIds } from '../domain/turmaIds';
import { findUnlockedSubjects } from '../domain/unlockedSubjects';
import { getPlanningInfo, hasAnyProgress, readFlowchartProgress, type PlanningInfo } from '../domain/planningStatus';

import subjectsData from '../data/subjects.json';
import electivesData from '../data/electives.json';
import ppgiSubjectsData from '../data/ppgiSubjects.json';
import { SEMESTERS, DEFAULT_SEMESTER_ID, LEGACY_SEMESTER_ID, findSemester, type Semester } from '../data/semestres';

import type { PeriodFilter } from '../components/Grade/DisciplineList';
import type { Subject } from '../types/subject.types';
import type { ElectiveOption } from '../types/electiveOption.types';

const subjects = subjectsData as Subject[];
const electives = electivesData as ElectiveOption[];
const ppgiSubjects = ppgiSubjectsData as PpgiSubject[];

/** Pré-requisitos das disciplinas do catálogo do BCC; PPGI e eletivas livres ficam de fora (sem situação). */
const preRequisitesById = new Map<string, string[]>([
  ...electives.map((option): [string, string[]] => [option.id, option.preRequisites ?? []]),
  ...subjects.map((subject): [string, string[]] => [subject.id, subject.preRequisites]),
]);
const mandatoryPeriodById = new Map<string, number>(subjects.map((subject) => [subject.id, subject.period]));
const shortNameById = new Map<string, string>([
  ...electives.map((option): [string, string] => [option.id, option.shortName]),
  ...subjects.map((subject): [string, string] => [subject.id, subject.shortName]),
]);

migrateLegacyGradeStorage(LEGACY_SEMESTER_ID);
SEMESTERS.forEach((semester) => migratePositionalTurmaIds(semester.id, semester.offer));

function buildCatalog(semester: Semester) {
  const { materias, turmas, ppgiTurmas } = semester.offer;
  const catalogOptions = [
    ...buildDisciplineOptions(subjects, electives, turmas, materias),
    ...buildPpgiOptions(ppgiSubjects, ppgiTurmas as PpgiSchedule[], materias),
  ];
  return {
    catalogOptions,
    periods: [...new Set(catalogOptions.map((option) => option.period).filter((period) => period > 0))].sort(
      (a, b) => a - b,
    ),
    hasElectives: catalogOptions.some((option) => option.period === 0),
    hasPpgiMestrado: catalogOptions.some((option) => option.period === -1 && option.program === 'mestrado'),
    hasPpgiDoutorado: catalogOptions.some((option) => option.period === -1 && option.program === 'doutorado'),
  };
}

export function Grade() {
  const [theme, setTheme] = usePersistedState<'dark' | 'light'>('flowchart:theme', 'dark');
  const [semesterId, setSemesterId] = usePersistedState<string>('grade:semester', DEFAULT_SEMESTER_ID);
  const semester = findSemester(semesterId);
  const isDark = theme === 'dark';

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  return (
    <>
      <Header theme={theme} onToggleTheme={handleToggleTheme} />
      <div className={`min-h-screen px-6 py-5 ${isDark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'}`}>
        <h2 className="mb-4 text-xl font-bold">Montar Grade Horária</h2>
        <GradePlanner key={semester.id} semester={semester} theme={theme} onSemesterChange={setSemesterId} />
      </div>
    </>
  );
}

interface GradePlannerProps {
  semester: Semester;
  theme: 'dark' | 'light';
  onSemesterChange: (semesterId: string) => void;
}

/** Grades A/B/C de um semestre. Remontado ao trocar de semestre, pra carregar o que está salvo nele. */
function GradePlanner({ semester, theme, onSemesterChange }: GradePlannerProps) {
  const { catalogOptions, periods, hasElectives, hasPpgiMestrado, hasPpgiDoutorado } = useMemo(
    () => buildCatalog(semester),
    [semester],
  );
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('all');
  const [armedId, setArmedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = usePersistedState<TabId>(gradeStorageKey(semester.id, 'activeTab'), 'A');
  const [tabsState, setTabsState] = usePersistedState<TabsState>(
    gradeStorageKey(semester.id, 'tabs'),
    semester.id === LEGACY_SEMESTER_ID ? getMigratedTabsState() : emptyTabsState(),
  );
  const [tabNames, setTabNames] = usePersistedState<Record<TabId, string>>(gradeStorageKey(semester.id, 'tabNames'), {
    A: 'Grade A',
    B: 'Grade B',
    C: 'Grade C',
  });
  const [customElectives, setCustomElectives] = usePersistedState<CustomElective[]>(
    gradeStorageKey(semester.id, 'customElectives'),
    [],
  );
  const isDark = theme === 'dark';
  const [feedback, setFeedback] = useState<string | null>(null);
  const [onlyCanTake, setOnlyCanTake] = usePersistedState<boolean>('grade:onlyCanTake', false);
  const [progress] = useState(readFlowchartProgress);
  const showPlanning = hasAnyProgress(progress);

  const planningBySubject = useMemo(() => {
    const map = new Map<string, PlanningInfo>();
    if (!showPlanning) return map;
    for (const [subjectId, preRequisites] of preRequisitesById) {
      map.set(subjectId, getPlanningInfo(subjectId, preRequisites, progress));
    }
    return map;
  }, [progress, showPlanning]);

  const options = useMemo(() => {
    return [...catalogOptions, ...buildCustomOptions(customElectives)];
  }, [catalogOptions, customElectives]);

  const listCardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!armedId) return;
    function handlePointerDown(event: PointerEvent) {
      if (listCardRef.current?.contains(event.target as Node)) return;
      setArmedId(null);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [armedId]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 3000);
    return () => clearTimeout(timer);
  }, [feedback]);

  function updateActiveTab(updater: (tab: TabData) => TabData) {
    setTabsState((current) => ({ ...current, [activeTab]: updater(current[activeTab]) }));
  }

  const currentTab = tabsState[activeTab] ?? { placedIds: [], colorAssignments: {} };
  const placedIds = useMemo(() => new Set(currentTab.placedIds), [currentTab.placedIds]);
  const colorAssignments = currentTab.colorAssignments;

  const armedOption = options.find((option) => option.id === armedId) ?? null;

  function placeOption(option: DisciplineOption) {
    if (isSameSubjectAlreadyPlaced(option, placedIds, options)) {
      setFeedback(`Você já tem uma turma de ${option.subjectId} na grade.`);
      return;
    } else if (hasConflict(option, placedIds, options)) {
      setFeedback(`${option.shortName} conflita com outra disciplina já encaixada.`);
      return;
    } else {
      const planning = planningBySubject.get(option.subjectId);
      if (planning?.status === 'bloqueada') {
        const missingNames = planning.missing.map((id) => shortNameById.get(id) ?? id).join(', ');
        setFeedback(`${option.shortName} encaixada, mas falta pré-requisito: ${missingNames}.`);
      } else if (planning?.status === 'concluida') {
        setFeedback(`${option.shortName} encaixada, mas está marcada como concluída no fluxograma.`);
      }

      updateActiveTab((tab) => {
        const nextColorAssignments = { ...tab.colorAssignments };

        if (!(option.subjectId in nextColorAssignments)) {
          const placedSubjectIds = new Set(
            options.filter((item) => tab.placedIds.includes(item.id)).map((item) => item.subjectId),
          );
          const usedIndices = [...placedSubjectIds]
            .map((subjectId) => nextColorAssignments[subjectId])
            .filter((index) => index !== undefined);
          nextColorAssignments[option.subjectId] = pickRandomColorIndex(usedIndices);
        }

        return {
          placedIds: [...tab.placedIds, option.id],
          colorAssignments: nextColorAssignments,
        };
      });
      setArmedId(null);
    }
  }

  function handleItemClick(option: DisciplineOption) {
    if (armedId === option.id) {
      placeOption(option);
      return;
    }
    setArmedId(option.id);
  }

  function handleRemove(optionId: string) {
    updateActiveTab((tab) => ({
      ...tab,
      placedIds: tab.placedIds.filter((id) => id !== optionId),
    }));
  }

  function handleTabChange(tabId: TabId) {
    setActiveTab(tabId);
    setArmedId(null);
  }

  function handleRenameTab(tabId: TabId, name: string) {
    setTabNames((current) => ({ ...current, [tabId]: name }));
  }

  function handleClearTab() {
    setTabsState((current) => ({ ...current, [activeTab]: { placedIds: [], colorAssignments: {} } }));
  }

  function handleCreateCustom(elective: CustomElective) {
    setCustomElectives((current) => [...current, elective]);
  }

  function handleCreateAndPlaceCustom(name: string, credits: number, day: string, time: string, duration: 2 | 4) {
    if (duration === 4) {
      const nextBlock = getNextTimeBlock(time);
      if (nextBlock && getOptionAt(day, nextBlock, placedIds, options) !== null) {
        setFeedback(`${nextBlock} em ${day} já está ocupado — não dá pra encaixar 4h aqui.`);
        return;
      }
    }

    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const elective: CustomElective = { id, name, credits, day, time, duration };

    setCustomElectives((current) => [...current, elective]);

    updateActiveTab((tab) => {
      const nextColorAssignments = { ...tab.colorAssignments };
      if (!(id in nextColorAssignments)) {
        const placedSubjectIds = new Set(
          options.filter((item) => tab.placedIds.includes(item.id)).map((item) => item.subjectId),
        );
        const usedIndices = [...placedSubjectIds]
          .map((subjectId) => nextColorAssignments[subjectId])
          .filter((index) => index !== undefined);
        nextColorAssignments[id] = pickRandomColorIndex(usedIndices);
      }
      return { placedIds: [...tab.placedIds, id], colorAssignments: nextColorAssignments };
    });
  }

  function handleDeleteCustom(optionId: string) {
    setCustomElectives((current) => current.filter((elective) => elective.id !== optionId));

    setTabsState((current) => {
      const next = { ...current } as TabsState;
      (Object.keys(next) as TabId[]).forEach((tabId) => {
        const tab = next[tabId];
        if (!tab.placedIds.includes(optionId)) return;
        const nextColorAssignments = { ...tab.colorAssignments };
        delete nextColorAssignments[optionId];
        next[tabId] = {
          placedIds: tab.placedIds.filter((id) => id !== optionId),
          colorAssignments: nextColorAssignments,
        };
      });
      return next;
    });

    if (armedId === optionId) setArmedId(null);
  }

  const placedOptions = options.filter((option) => placedIds.has(option.id));
  const credits = placedOptions.reduce((sum, option) => sum + option.credits, 0);
  const hoursPerWeek = placedOptions.reduce((sum, option) => sum + option.hours, 0);

  // Obrigatórias primeiro (por período), depois as eletivas.
  const unlockedNames = findUnlockedSubjects(
    new Set(placedOptions.map((option) => option.subjectId)),
    preRequisitesById,
    progress,
  )
    .sort((a, b) => (mandatoryPeriodById.get(a) ?? 99) - (mandatoryPeriodById.get(b) ?? 99))
    .map((subjectId) => shortNameById.get(subjectId) ?? subjectId);

  const cardClass = isDark ? 'bg-neutral-900' : 'bg-neutral-100';

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <div
          ref={listCardRef}
          className={`order-3 max-h-140 overflow-hidden rounded-xl p-4 lg:order-1 lg:max-h-155 ${cardClass}`}
        >
          <DisciplineList
            theme={theme}
            options={options}
            periods={periods}
            hasElectives={hasElectives}
            hasPpgiMestrado={hasPpgiMestrado}
            hasPpgiDoutorado={hasPpgiDoutorado}
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
            armedId={armedId}
            placedIds={placedIds}
            colorAssignments={colorAssignments}
            onItemClick={handleItemClick}
            onRemove={handleRemove}
            onCreateCustom={handleCreateCustom}
            onDeleteCustom={handleDeleteCustom}
            showPlanning={showPlanning}
            planningBySubject={planningBySubject}
            shortNameById={shortNameById}
            onlyCanTake={onlyCanTake}
            onOnlyCanTakeChange={setOnlyCanTake}
          />
        </div>

        <div className="order-1 lg:order-2">
          <GradeTabs
            theme={theme}
            activeTab={activeTab}
            tabNames={tabNames}
            onChange={handleTabChange}
            onRename={handleRenameTab}
            onClearTab={handleClearTab}
            semesters={SEMESTERS}
            semester={semester}
            onSemesterChange={onSemesterChange}
          />

          <div className={`overflow-x-auto rounded-xl p-4 ${cardClass}`}>
            <ScheduleGrid
              theme={theme}
              options={options}
              placedIds={placedIds}
              armedOption={armedOption}
              colorAssignments={colorAssignments}
              onRemove={handleRemove}
              onCreateAndPlaceCustom={handleCreateAndPlaceCustom}
            />
          </div>

          <GradeSummary
            theme={theme}
            credits={credits}
            hoursPerWeek={hoursPerWeek}
            placedOptions={placedOptions}
            unlockedNames={unlockedNames}
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg ${
            isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-900 text-white'
          }`}
        >
          {feedback}
        </div>
      )}
    </>
  );
}