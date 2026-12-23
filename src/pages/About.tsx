import type { ReactNode } from 'react';
import { Header } from '../components/Header';
import { usePersistedState } from '../hooks/usePersistedState';

interface Item {
  lead?: string;
  text: string;
}

interface Section {
  id: string;
  nav: string;
  title: string;
  items: Item[];
}

const sections: Section[] = [
  {
    id: 'fluxo',
    nav: 'Fluxograma',
    title: 'Fluxograma',
    items: [
      {
        lead: 'Selecionar:',
        text: 'Clique numa disciplina: um anel azul aparece, pré-requisitos ficam em azul e o que ela destrava em roxo. O painel abaixo mostra os detalhes. Clique fora pra desselecionar.',
      },
      {
        lead: 'Status:',
        text: 'Clique de novo: disponível → concluída → cursando → disponível. Só dá pra concluir com pré-requisitos cumpridos. Ao desmarcar uma concluída, o que dependia dela também é desmarcado; o aviso embaixo permite manter.',
      },
      {
        lead: 'Eletivas:',
        text: 'Vaga vazia abre um modal de busca. Preenchida, clique curto funciona como disciplina normal; segure 1 segundo pra trocar.',
      },
      {
        lead: 'Visualização no celular:',
        text: 'Os dois ícones no topo do fluxograma (apenas mobile) trocam o jeito de ver a grade. O primeiro, de quadrados maiores, é o padrão novo e o segundo é o classico, do formato do flowchart antigo, com uma linha por período.',
      },
      {
        lead: 'Período e créditos:',
        text: '"Marcar período todo" conclui o que está disponível e vira "Desmarcar período todo" quando 100% completo. O painel embaixo mostra créditos totais e por categoria: obrigatórias, eletivas, humanidades, livre escolha.',
      },
    ],
  },
  {
    id: 'grade',
    nav: 'Montar Grade',
    title: 'Montar Grade',
    items: [
      {
        lead: 'Encaixar e remover:',
        text: 'Clique duas vezes numa disciplina da lista pra encaixar. Pra remover, clique no X do item ou duas vezes no quadrado na grade.',
      },
      {
        lead: 'O que dá pra cursar:',
        text: 'A lista usa o que você marcou no fluxograma: cada disciplina mostra se já foi concluída, se você está cursando, se está liberada ou o que falta. "Liberada se passar" quer dizer que o pré-requisito que falta é uma disciplina que você está cursando agora. A opção "Só o que posso cursar" esconde o resto.',
      },
      {
        lead: 'Cores e conflitos:',
        text: 'Cada disciplina ganha uma cor sorteada, sem repetir as da grade. Conflito de horário mostra um selo e não deixa encaixar; duas turmas da mesma disciplina também não.',
      },
      {
        lead: 'Várias grades:',
        text: 'Até 3 abas independentes; clique duas vezes no nome pra renomear. Quando houver horários de mais de um semestre, escolha o semestre no topo: cada um guarda as próprias grades.',
      },
      {
        lead: 'Eletivas e PPGI:',
        text: 'O dropdown de período tem Eletivas e PPGI (Mestrado e Doutorado). Eletivas livres: botão "+ Nova eletiva livre" ou duplo clique numa célula vazia, com 2h ou 4h.',
      },
    ],
  },
  {
    id: 'comp',
    nav: 'Atividades Complementares',
    title: 'Atividades Complementares',
    items: [
      {
        lead: 'Lançar atividades:',
        text: 'Lance cada atividade (tipo, quantidade/duração, descrição opcional) e o app converte em horas. Cada categoria tem teto próprio (nenhuma passa de 54h); a barra mostra em azul quanto entraria e avisa se estourar.',
      },
      {
        lead: 'Cálculo de horas:',
        text: 'O total acompanha as 90h do RCS (ICPX06). A página só calcula: o pedido é feito por e-mail à COAC, com o formulário oficial e os comprovantes (links no topo da página).',
      },
    ],
  },
];

const legend = [
  { color: 'bg-red-400', label: 'Disponível (pré-requisitos ok)' },
  { color: 'bg-green-500', label: 'Concluída' },
  { color: 'bg-yellow-400', label: 'Cursando' },
  { color: 'bg-neutral-500', label: 'Bloqueada (falta pré-requisito)' },
  { color: 'bg-blue-500', label: 'Pré-requisito da selecionada' },
  { color: 'bg-purple-500', label: 'Destravada pela selecionada' },
  { color: 'bg-pink-500', label: 'Vaga de eletiva do curso' },
  { color: 'bg-zinc-400', label: 'Vaga de humanidades' },
  { color: 'bg-zinc-600', label: 'Vaga de livre escolha' },
];

const navItems = [
  ...sections.map((section) => ({ id: section.id, label: section.nav })),
  { id: 'cores', label: 'Cores' },
  { id: 'creditos', label: 'Créditos' },
];

interface AboutSectionProps {
  id: string;
  title: string;
  headingClass: string;
  dividerClass: string;
  children: ReactNode;
}

function AboutSection({ id, title, headingClass, dividerClass, children }: AboutSectionProps) {
  return (
    <section id={id} className={`scroll-mt-4 border-t pt-6 ${dividerClass}`}>
      <h2 className={`mb-3 text-xl font-bold leading-[1.7] ${headingClass}`}>{title}</h2>
      {children}
    </section>
  );
}

export function About() {
  const [theme, setTheme] = usePersistedState<'dark' | 'light'>('flowchart:theme', 'dark');
  const isDark = theme === 'dark';

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  const headingClass = isDark ? 'text-neutral-50' : 'text-neutral-900';
  const bodyClass = isDark ? 'text-neutral-300' : 'text-neutral-700';
  const dividerClass = isDark ? 'border-neutral-800' : 'border-neutral-200';
  const navLinkClass = isDark ? 'text-neutral-50 hover:text-blue-300' : 'text-neutral-900 hover:text-blue-600';

  return (
    <>
      <Header theme={theme} onToggleTheme={handleToggleTheme} />
      <div className={`min-h-screen ${isDark ? 'bg-neutral-950' : 'bg-neutral-50'}`}>
        <div className="mx-auto flex max-w-270 flex-col gap-8 px-5 py-8 lg:flex-row lg:items-start lg:gap-12 lg:py-12">
          <nav
            aria-label="Seções"
            className="hidden text-sm lg:sticky lg:top-6 lg:flex lg:w-50 lg:shrink-0 lg:flex-col lg:leading-11"
          >
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} className={`transition-colors ${navLinkClass}`}>
                {item.label}
              </a>
            ))}
          </nav>

          <main className={`flex w-full min-w-0 max-w-180 flex-1 flex-col gap-10 self-center lg:self-auto text-[15px] leading-[1.7] ${bodyClass}`}>
            <div>
              <h1 className={`mb-3 text-[32px] font-bold leading-[1.7] ${headingClass}`}>Sobre</h1>
              <p>
                Um mapa interativo da grade curricular do Bacharelado em Ciência da Computação da UFRJ. No celular, dá pra
                instalar como app pelo menu (☰) → "Baixar Flowchart".
              </p>
            </div>

            {sections.map((section) => (
              <AboutSection key={section.id} id={section.id} title={section.title} headingClass={headingClass} dividerClass={dividerClass}>
                <div className="space-y-4">
                  {section.items.map((item) => (
                    <p key={item.text}>
                      {item.lead && <strong className={`font-bold ${headingClass}`}>{item.lead}</strong>} {item.text}
                    </p>
                  ))}
                </div>
              </AboutSection>
            ))}

            <AboutSection id="cores" title="O que cada cor significa" headingClass={headingClass} dividerClass={dividerClass}>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {legend.map((item) => (
                  <span key={item.label} className="flex items-center gap-2.5">
                    <span className={`h-3.5 w-3.5 shrink-0 rounded-sm ${item.color}`} />
                    {item.label}
                  </span>
                ))}
              </div>
            </AboutSection>

            <AboutSection id="creditos" title="Créditos" headingClass={headingClass} dividerClass={dividerClass}>
              <p>
                Esta é uma nova versão do fluxograma interativo da grade curricular de Ciência da Computação da UFRJ, criado
                originalmente por{' '}
                <a
                  href="https://henrichris.github.io/flowchart"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`underline underline-offset-2 ${headingClass}`}
                >
                  Henrique Chrispim
                </a>
                . Feito por: João Victor Borges Nascimento.
              </p>
            </AboutSection>
          </main>
        </div>
      </div>
    </>
  );
}
