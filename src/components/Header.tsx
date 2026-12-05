import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Menu, ChartBar, CalendarDays, Info, Download, ClipboardList, Check, X } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';
interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const isDark = theme === 'dark';
  const hoverClass = isDark ? 'hover:bg-white/10' : 'hover:bg-black/5';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header
      className={`relative flex items-center justify-between border-b px-6 py-3 ${
        isDark ? 'border-neutral-800 bg-neutral-900 text-white' : 'border-neutral-200 bg-white text-neutral-900'
      }`}
    >
      <div>
          <Link
          to="/"
          className={`m-0 whitespace-nowrap text-3xl font-bold`}
        >
          Flowchart BCC
        </Link>
      </div>

      <div className="hidden items-center gap-2 md:flex">
        <Link
          to="/"
          className={`rounded-lg px-3 py-2 text-sm font-medium text-current ${hoverClass}`}
        >
          Flowchart
        </Link>
        <Link
          to="/grade"
          className={`rounded-lg px-3 py-2 text-sm font-medium text-current ${hoverClass}`}
        >
          Montar Grade
        </Link>
        <Link
          to="/atividades-complementares"
          className={`rounded-lg px-3 py-2 text-sm font-medium text-current ${hoverClass}`}
        >
          At. Complementares
        </Link>
        <Link
          to="/sobre"
          className={`rounded-lg px-3 py-2 text-sm font-medium text-current ${hoverClass}`}
        >
          Sobre
        </Link>

        <button
          type="button"
          aria-label="Alternar tema claro e escuro"
          onClick={onToggleTheme}
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-current ${hoverClass}`}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <button
        type="button"
        aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setIsMenuOpen((open) => !open)}
        className={`flex h-9 w-9 items-center justify-center rounded-lg text-current md:hidden ${hoverClass}`}
      >
        {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {isMenuOpen && (
        <div
          className={`absolute right-4 top-full z-50 mt-2 flex w-48 flex-col gap-1 rounded-lg border p-2 shadow-lg md:hidden ${
            isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'
          }`}
        >
           <Link
          to="/"
          onClick={closeMenu}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-current ${hoverClass}`}
        >
          <ChartBar className="h-4 w-4" />Flowchart
        </Link>

          <Link
            to="/grade"
            onClick={closeMenu}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-current ${hoverClass}`}
          >
            <CalendarDays className="h-4 w-4" />Montar Grade
          </Link>

          <Link
            to="/atividades-complementares"
            onClick={closeMenu}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-current ${hoverClass}`}
          >
            <ClipboardList className="h-4 w-4" />At. Complement
          </Link>

          <Link
            to="/sobre"
            onClick={closeMenu}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-current ${hoverClass}`}
          >
            <Info className="h-4 w-4" />Sobre
          </Link>

          <div className={`my-1 border-t ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`} />

          <button
            type="button"
            onClick={() => {
              onToggleTheme();
              closeMenu();
            }}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-current ${hoverClass}`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'Modo claro' : 'Modo escuro'}
          </button>

          {canInstall && (
            <button
              type="button"
              onClick={() => {
                promptInstall();
                closeMenu();
              }}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-current ${hoverClass}`}
            >
              <Download className="h-4 w-4" />
              Baixar Flowchart
            </button>
          )}

          {isInstalled && (
            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium ${
                isDark ? 'text-neutral-500' : 'text-neutral-400'
              }`}
            >
              <Check className="h-4 w-4" />
              Já baixado
            </div>
          )}
        </div>
      )}
    </header>
  );
}