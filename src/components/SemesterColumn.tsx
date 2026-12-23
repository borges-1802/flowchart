import type { Subject, SubjectStatus } from '../types/subject.types';
import type { ElectiveSlot } from '../types/electiveSlot.types';
import { SubjectBox } from './SubjectBox';
import { SlotBox } from './Slotbox';

interface SelectedElective {
  id: string;
  name: string;
  shortName: string;
}

interface SemesterColumnProps {
  period: number;
  subjects: Subject[];
  slots: ElectiveSlot[];
  getStatus: (id: string, preRequisites: string[]) => SubjectStatus;
  selectedId: string | null;
  onBoxClick: (id: string) => void;
  selectedElectives: Record<string, SelectedElective>;
  onSlotClick: (slot: ElectiveSlot) => void;
  onSlotOpenPicker: (slotId: string) => void;
  onSlotRemove: (slot: ElectiveSlot) => void;
  onCompleteAll: () => void;
  isComplete: boolean;
  onUncompleteAll: () => void;
  theme: 'dark' | 'light';
  showOverrideForId: string | null;
  onConfirmOverride: () => void;
  onDismissOverride: () => void;
  getElectivePreRequisites: (slot: ElectiveSlot, electiveId: string) => string[];
  compact?: boolean;
}

export function SemesterColumn({
  period,
  subjects,
  slots,
  getStatus,
  selectedId,
  onBoxClick,
  selectedElectives,
  onSlotClick,
  onSlotOpenPicker,
  onSlotRemove,
  onCompleteAll,
  isComplete,
  onUncompleteAll,
  theme,
  showOverrideForId,
  onConfirmOverride,
  onDismissOverride,
  getElectivePreRequisites,
  compact = false,
}: SemesterColumnProps) {
  return (
    <div className="w-full sm:w-34 sm:shrink-0">
      <p className={`mb-1.5 text-center text-[11px] text-neutral-500 ${compact ? "hidden sm:block" : ""}`}>Período {period}</p>
      <div
        className={`grid sm:flex sm:flex-col sm:gap-2 ${compact ? "grid-cols-6 gap-1.5" : "grid-cols-3 gap-2"}`}
      >
        {subjects.map((subject) => (
          <SubjectBox
            key={subject.id}
            subject={subject}
            status={getStatus(subject.id, subject.preRequisites)}
            isSelected={selectedId === subject.id}
            onClick={onBoxClick}
            compact={compact}
          />
        ))}
        {slots.map((slot) => {
          const selected = selectedElectives[slot.id] ?? null;
          return (
            <SlotBox
              key={slot.id}
              slot={slot}
              selected={selected}
              status={selected ? getStatus(selected.id, getElectivePreRequisites(slot, selected.id)) : 'locked'}
              isSelected={selected ? selectedId === selected.id : false}
              onClick={() => onSlotClick(slot)}
              onOpenPicker={() => onSlotOpenPicker(slot.id)}
              onRemove={() => onSlotRemove(slot)}
              theme={theme}
              showRequirementOverride={selected ? selected.id === showOverrideForId : false}
              onConfirmOverride={onConfirmOverride}
              onDismissOverride={onDismissOverride}
              compact={compact}
            />
          );
        })}
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          if (isComplete) {
            onUncompleteAll();
          } else {
            onCompleteAll();
          }
        }}
        className={`col-span-3 mt-2 w-full rounded-lg border py-1.5 text-[11px] font-medium transition-colors sm:col-span-1 ${compact ? "hidden sm:block " : ""}${
          isComplete
            ? 'border-neutral-600/50 text-neutral-400 hover:bg-neutral-500/10'
            : 'border-green-600/50 text-green-500 hover:bg-green-500/10'
        }`}
      >
        {isComplete ? 'Desmarcar período todo' : 'Marcar período todo'}
      </button>
    </div>
  );
}