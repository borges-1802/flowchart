import type { Subject, SubjectStatus } from '../types/subject.types';

interface SubjectBoxProps {
  subject: Subject;
  status: SubjectStatus;
  isSelected: boolean;
  onClick: (id: string) => void;
  compact?: boolean;
}

const statusColorClasses: Record<SubjectStatus, string> = {
  locked: 'bg-neutral-500 text-white',
  available: 'bg-red-400 text-white',
  'in-progress': 'bg-yellow-400 text-neutral-900',
  completed: 'bg-green-600 text-white',
  'highlighted-pre': 'bg-blue-500 text-white',
  'highlighted-post': 'bg-purple-500 text-white',
};

export function SubjectBox({ subject, status, isSelected, onClick, compact = false }: SubjectBoxProps) {
  return (
    <button
      type="button"
      id={`subject-${subject.id}`}
      onClick={(event) => {
        event.stopPropagation();
        onClick(subject.id);
      }}
      className={`flex w-full items-center justify-center text-center font-semibold leading-tight transition-transform duration-200 active:scale-95 ${
        compact
          ? 'h-14 rounded-lg px-0.5 text-[9px] wrap-anywhere sm:h-13.5 sm:rounded-[10px] sm:px-2 sm:text-xs'
          : 'h-13.5 rounded-[10px] px-2 text-xs'
      } ${statusColorClasses[status]} ${isSelected ? 'ring-2 ring-blue-400' : ''}`}
    >
      <span className="hidden sm:inline">{subject.name}</span>
      <span className="inline sm:hidden">{subject.shortName}</span>
    </button>
  );
}