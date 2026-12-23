import { useEffect, useState, useRef } from 'react';

import { usePersistedState } from '../hooks/usePersistedState';

import { Header } from '../components/Header';
import { SemesterColumn } from '../components/SemesterColumn';
import { SelectElectiveModal } from '../components/SelectElectiveModal';
import { SubjectDetailPanel } from '../components/SubjectDetailPanel';
import { Legend } from '../components/Legend';
import { ViewToggle, type MobileView } from '../components/ViewToggle';
import { CreditsCounter } from '../components/CreditsCounter';
import { ExportButton } from '../components/ExportButton';
import { ExportPortraitGrid } from '../components/ExportPortraitGrid';

import { getSubjectStatus } from '../domain/getSubjectStatus';
import { computeCreditsSummary } from '../domain/creditsSummary';
import { findSubjectLike } from '../domain/findSubjectLike';
import { migrateRenamedSubjects, syncSelectedElectiveNames } from '../domain/renamedSubjects';
import { cascadeUncomplete } from '../domain/cascadeUncomplete';

import subjectsData from '../data/subjects.json';
import electiveSlotsData from '../data/electiveSlots.json';
import electivesData from '../data/electives.json';
import humanitiesData from '../data/humanities.json';

import type { Subject } from '../types/subject.types';
import type { ElectiveSlot } from '../types/electiveSlot.types';
import type { ElectiveOption } from '../types/electiveOption.types';

interface HumanitiesOption {
  id: string;
  name: string;
  shortName: string;
  credits: number;
}

const subjects = subjectsData as Subject[];
const electiveSlots = electiveSlotsData as ElectiveSlot[];
const electives = electivesData as ElectiveOption[];
const humanities = humanitiesData as HumanitiesOption[];

migrateRenamedSubjects();
syncSelectedElectiveNames([...electives, ...humanities]);
const nameById = new Map<string, string>([
  ...subjects.map((subject): [string, string] => [subject.id, subject.name]),
  ...electives.map((option): [string, string] => [option.id, option.name]),
  ...humanities.map((option): [string, string] => [option.id, option.name]),
]);
const preRequisitesById = new Map<string, string[]>([
  ...electives.map((option): [string, string[]] => [option.id, option.preRequisites ?? []]),
  ...subjects.map((subject): [string, string[]] => [subject.id, subject.preRequisites]),
]);
const getPreRequisitesById = (id: string) => preRequisitesById.get(id) ?? [];
const periods = [
  ...new Set([...subjects.map((subject) => subject.period), ...electiveSlots.map((slot) => slot.period)]),
].sort((a, b) => a - b);

interface SelectedElective {
  id: string;
  name: string;
  shortName: string;
}

export function Home() {
  const [theme, setTheme] = usePersistedState<'dark' | 'light'>('flowchart:theme', 'dark');
  const [mobileView, setMobileView] = usePersistedState<MobileView>('flowchart:mobileView', 'padrao');
  const [completedIds, setCompletedIds] = usePersistedState<string[]>('flowchart:completedIds', []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inProgressIds, setInProgressIds] = usePersistedState<string[]>('flowchart:inProgressIds', []);
  const [selectedElectives, setSelectedElectives] = usePersistedState<Record<string, SelectedElective>>(
    'flowchart:selectedElectives',
    {},
  );
  const [openSlotId, setOpenSlotId] = useState<string | null>(null);
  const [cascadeNotice, setCascadeNotice] = useState<string[] | null>(null);
  const cascadeNoticeRef = useRef<HTMLDivElement>(null);
  const fluxogramaRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  /** Desmarca as disciplinas e, em cascata, as concluídas que dependiam delas. */
  function uncomplete(ids: string[]) {
    const result = cascadeUncomplete(ids, completedIds, getPreRequisitesById);
    setCompletedIds(result.completedIds);
    setCascadeNotice(result.alsoUncompleted.length > 0 ? result.alsoUncompleted : null);
  }

  function handleKeepCascaded() {
    if (!cascadeNotice) return;
    setCompletedIds((current) => [...new Set([...current, ...cascadeNotice])]);
    setCascadeNotice(null);
  }

  function handleEntityClick(id: string, preRequisites: string[]) {
    if (selectedId === id) {
      const isAvailable = preRequisites.every((reqId) => completedIds.includes(reqId));
      const isCompleted = completedIds.includes(id);
      const isInProgress = inProgressIds.includes(id);

      if (isInProgress) {
        setInProgressIds((current) => current.filter((inProgressId) => inProgressId !== id));
      } else if (isCompleted) {
        uncomplete([id]);
        setInProgressIds((current) => [...current, id]);
      } else if (isAvailable) {
        setCompletedIds((current) => [...current, id]);
      }
      setSelectedId(null);
      return;
    }

    setSelectedId(id);
  }

  function handleBoxClick(id: string) {
    const subject = subjects.find((item) => item.id === id);
    if (!subject) return;
    handleEntityClick(id, subject.preRequisites);
  }

  function getElectivePreRequisites(slot: ElectiveSlot, electiveId: string): string[] {
    return slot.kind === 'condicionada' ? (electives.find((option) => option.id === electiveId)?.preRequisites ?? []) : [];
  }

  function handleSlotClick(slot: ElectiveSlot) {
    const selected = selectedElectives[slot.id];
    if (!selected) return;

    const preRequisites = getElectivePreRequisites(slot, selected.id);

    handleEntityClick(selected.id, preRequisites);
  }

  function handleSelectElective(option: { id: string; name: string; shortName: string }) {
    if (!openSlotId) return;

    const previous = selectedElectives[openSlotId];
    if (previous && previous.id !== option.id) {
      uncomplete([previous.id]);
      setInProgressIds((current) => current.filter((id) => id !== previous.id));
      if (selectedId === previous.id) setSelectedId(null);
    }

    setSelectedElectives((current) => ({ ...current, [openSlotId]: option }));
    setOpenSlotId(null);
  }

  function handleCompleteColumn(period: number) {
    const isUnlocked = (preRequisites: string[]) => preRequisites.every((id) => completedIds.includes(id));

    const subjectIds = subjects
      .filter((subject) => subject.period === period && isUnlocked(subject.preRequisites))
      .map((subject) => subject.id);

    const slotIds = electiveSlots
      .filter((slot) => slot.period === period)
      .map((slot) => {
        const selected = selectedElectives[slot.id];
        if (!selected) return null;

        const preRequisites =
          slot.kind === 'condicionada'
            ? (electives.find((option) => option.id === selected.id)?.preRequisites ?? [])
            : [];

        return isUnlocked(preRequisites) ? selected.id : null;
      })
      .filter((id): id is string => Boolean(id));

    const idsToComplete = [...subjectIds, ...slotIds];

    setCompletedIds((current) => [...new Set([...current, ...idsToComplete])]);
  }

  function getPeriodIds(period: number): string[] {
    const subjectIds = subjects.filter((subject) => subject.period === period).map((subject) => subject.id);
    const slotIds = electiveSlots
      .filter((slot) => slot.period === period)
      .map((slot) => selectedElectives[slot.id]?.id)
      .filter((id): id is string => Boolean(id));
    return [...subjectIds, ...slotIds];
  }

  function isPeriodComplete(period: number): boolean {
    const ids = getPeriodIds(period);
    return ids.length > 0 && ids.every((id) => completedIds.includes(id));
  }

  function handleUncompleteColumn(period: number) {
    uncomplete(getPeriodIds(period));
  }

  const isDark = theme === 'dark';
  const selectedSubject = selectedId ? findSubjectLike(selectedId, subjects, electives, humanities) : null;

  const selectedStatus = selectedSubject
    ? getSubjectStatus({
        id: selectedSubject.id,
        preRequisites: selectedSubject.preRequisites,
        completedIds,
        inProgressIds,
        selectedSubject,
      })
    : null;

  const isSelectedElective = selectedSubject ? !subjects.some((subject) => subject.id === selectedSubject.id) : false;
  const showOverrideForId = selectedSubject && isSelectedElective && selectedStatus === 'locked' ? selectedSubject.id : null;

  function handleForceComplete(id: string) {
    setCompletedIds((current) => (current.includes(id) ? current : [...current, id]));
  }
  const openSlot = electiveSlots.find((slot) => slot.id === openSlotId) ?? null;

  function handleRemoveElective(slot: ElectiveSlot) {
  const selected = selectedElectives[slot.id];
  if (!selected) return;

  setSelectedElectives((current) => {
    const rest = { ...current };
    delete rest[slot.id];
    return rest;
  });

  uncomplete([selected.id]);
  setInProgressIds((current) => current.filter((id) => id !== selected.id));

  if (selectedId === selected.id) {
    setSelectedId(null);
  }
}

  useEffect(() => {
    document.body.style.overflow = openSlot ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [openSlot]);

  useEffect(() => {
    document.body.style.backgroundColor = isDark ? '#0a0a0a' : '#fafafa';
  }, [isDark]);

  useEffect(() => {
    if (!cascadeNotice) return;
    const timer = setTimeout(() => setCascadeNotice(null), 7000);

    function handleOutsidePointer(event: PointerEvent) {
      if (cascadeNoticeRef.current && !cascadeNoticeRef.current.contains(event.target as Node)) {
        setCascadeNotice(null);
      }
    }
    document.addEventListener('pointerdown', handleOutsidePointer);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', handleOutsidePointer);
    };
  }, [cascadeNotice]);

  return (
    <div
      className={`min-h-screen ${isDark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'}`}
      onClick={() => setSelectedId(null)}
    >
      <Header theme={theme} onToggleTheme={handleToggleTheme} />

      <div className="flex justify-end px-4 pt-2 sm:hidden" onClick={(event) => event.stopPropagation()}>
        <ViewToggle value={mobileView} onChange={setMobileView} theme={theme} />
      </div>

      <div ref={fluxogramaRef} className="flex flex-col items-center">
        <div
          className={`flex w-full flex-col px-4 pb-4 pt-2 sm:flex-row sm:p-4 sm:justify-center-safe sm:gap-2 sm:overflow-x-auto ${
            mobileView === 'classic' ? 'gap-2' : 'gap-5'
          }`}
        >
          {periods.map((period) => (
            <SemesterColumn
              key={period}
              period={period}
              subjects={subjects.filter((subject) => subject.period === period)}
              slots={electiveSlots.filter((slot) => slot.period === period)}
              getStatus={(id, preRequisites) =>
                getSubjectStatus({ id, preRequisites, completedIds, inProgressIds, selectedSubject })
              }
              selectedId={selectedId}
              onBoxClick={handleBoxClick}
              selectedElectives={selectedElectives}
              onSlotClick={handleSlotClick}
              onSlotOpenPicker={setOpenSlotId}
              onCompleteAll={() => handleCompleteColumn(period)}
              isComplete={isPeriodComplete(period)}
              onUncompleteAll={() => handleUncompleteColumn(period)}
              theme={theme}
              showOverrideForId={showOverrideForId}
              onConfirmOverride={() => selectedSubject && handleForceComplete(selectedSubject.id)}
              onDismissOverride={() => setSelectedId(null)}
              getElectivePreRequisites={getElectivePreRequisites}
              onSlotRemove={handleRemoveElective}
              compact={mobileView === 'classic'}
            />
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 px-4 pb-6 pt-1">
          <CreditsCounter
            theme={theme}
            summary={computeCreditsSummary(subjects, electives, humanities, electiveSlots, completedIds, inProgressIds, selectedElectives)}
          />
          <Legend theme={theme} />
        </div>
      </div>

      <ExportPortraitGrid
        ref={portraitRef}
        periods={periods}
        subjects={subjects}
        electiveSlots={electiveSlots}
        selectedElectives={selectedElectives}
        getStatus={(id, preRequisites) =>
          getSubjectStatus({ id, preRequisites, completedIds, inProgressIds, selectedSubject })
        }
        getElectivePreRequisites={getElectivePreRequisites}
        summary={computeCreditsSummary(subjects, electives, humanities, electiveSlots, completedIds, inProgressIds, selectedElectives)}
      />

      <div className="flex justify-center px-4 pb-4 pt-2">
        <ExportButton landscapeRef={fluxogramaRef} portraitRef={portraitRef} isDark={isDark} />
      </div>

      {cascadeNotice && (
        <div
          ref={cascadeNoticeRef}
          role="status"
          onClick={(event) => event.stopPropagation()}
          className={`fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-lg px-4 py-3 text-sm shadow-lg ${
            isDark ? 'bg-neutral-800 text-white' : 'bg-neutral-900 text-white'
          }`}
        >
          <p className="flex-1">
            Também desmarquei os pós requisitos:{' '}
            <span className="font-semibold">{cascadeNotice.map((id) => nameById.get(id) ?? id).join(', ')}</span>.
          </p>
          <button
            type="button"
            onClick={handleKeepCascaded}
            className="shrink-0 rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25"
          >
            Manter marcadas
          </button>
        </div>
      )}

      {selectedSubject && <SubjectDetailPanel theme={theme} subject={selectedSubject} nameById={nameById} />}

      {openSlot && (
        <SelectElectiveModal
          slot={openSlot}
          theme={theme}
          onSelect={handleSelectElective}
          onClose={() => setOpenSlotId(null)}
          usedIds={
            new Set(
              Object.entries(selectedElectives)
                .filter(([slotId]) => slotId !== openSlot.id)
                .map(([, selected]) => selected.id),
            )
          }
        />
      )}
    </div>
  );
}