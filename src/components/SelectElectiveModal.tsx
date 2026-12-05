import { useMemo, useState } from 'react';
import { Modal } from './Modal';
import electivesData from '../data/electives.json';
import humanitiesData from '../data/humanities.json';
import type { ElectiveSlot } from '../types/electiveSlot.types';
import type { ElectiveOption } from '../types/electiveOption.types';

interface HumanitiesOption {
  id: string;
  name: string;
  shortName: string;
  credits: number;
}

const electives = electivesData as ElectiveOption[];
const humanities = humanitiesData as HumanitiesOption[];

interface SelectElectiveModalProps {
  slot: ElectiveSlot;
  theme: 'dark' | 'light';
  onSelect: (option: { id: string; name: string; shortName: string }) => void;
  onClose: () => void;
  usedIds: Set<string>;
}

export function SelectElectiveModal({ slot, theme, onSelect, onClose, usedIds }: SelectElectiveModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [freeText, setFreeText] = useState('');
  const isDark = theme === 'dark';

  const inputClass = isDark
    ? 'border-neutral-700 bg-neutral-800 text-white'
    : 'border-neutral-300 bg-neutral-100 text-neutral-900';

  const listItemHoverClass = isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100';

  const pool = useMemo(
    () => (slot.kind === 'condicionada' ? electives : slot.kind === 'humanidades' ? humanities : []),
    [slot.kind],
  );

  const filteredOptions = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return pool.filter(
      (option) =>
        !usedIds.has(option.id) &&
        (option.name.toLowerCase().includes(query) || option.id.toLowerCase().includes(query)),
    );
  }, [pool, searchQuery, usedIds]);

  if (slot.kind === 'livre') {
    return (
      <Modal theme={theme} onClose={onClose}>
        <div className="p-4">
          <h3 className="mb-3 text-base font-semibold">Disciplina de livre escolha</h3>
          <p className={`mb-3 text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
            Pode ser qualquer disciplina da UFRJ, sem lista fechada. Digite o nome.
          </p>
          <input
            autoFocus
            type="text"
            value={freeText}
            onChange={(event) => setFreeText(event.target.value)}
            placeholder="Nome da disciplina"
            className={`mb-3 w-full rounded-lg border px-3 py-2 text-sm ${inputClass}`}
          />
          <button
            type="button"
            disabled={!freeText.trim()}
            onClick={() => onSelect({ id: slot.id, name: freeText.trim(), shortName: freeText.trim() })}
            className="w-full rounded-lg bg-yellow-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            Confirmar
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal theme={theme} onClose={onClose}>
      <div className="p-4 pb-2">
        <h3 className="mb-3 text-base font-semibold">
          {slot.kind === 'condicionada' ? 'Escolha uma eletiva do curso' : 'Escolha uma humanidade'}
        </h3>
        <input
          autoFocus
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Pesquisar disciplina..."
          className={`w-full rounded-lg border px-3 py-2 text-sm ${inputClass}`}
        />
      </div>

      <ul className="max-h-80 overflow-y-auto px-2 pb-2">
        {filteredOptions.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              onClick={() => onSelect({ id: option.id, name: option.name, shortName: option.shortName })}
              className={`w-full rounded-lg px-2 py-2 text-left text-sm ${listItemHoverClass}`}
            >
              {option.id} | {option.name}
            </button>
          </li>
        ))}
        {filteredOptions.length === 0 && (
          <li className={`px-2 py-4 text-center text-sm ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
            Nenhuma disciplina encontrada.
          </li>
        )}
      </ul>
    </Modal>
  );
}