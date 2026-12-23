## Atualizando o Flowchart

Fluxograma interativo para estudantes de Ciência da Computação da UFRJ visualizarem a grade curricular, acompanharem pré-requisitos, montarem horários e registrarem atividades complementares.

- **Site:** https://borges-1802.github.io/flowchart/
- **Autor:** João Victor Borges
- **Projeto original:** Henrique Chrispim

## Atualizando a oferta de turmas

Os horários ficam em `src/data/semestres/<semestre>.json`. A grade salva de cada aluno identifica a turma por **disciplina + código** (ex.: `ICP131-T1`), então:

- Turma nova recebe um **código novo**, que ainda não exista na disciplina.
- **Não renomeie nem reaproveite** o código de uma turma já publicada: quem a salvou perde a matéria ou passa a ver outra.
- Mudar horário ou professor de uma turma é seguro. Incluir, remover ou reordenar turmas também.
- Para um semestre novo, crie o JSON e acrescente a entrada em `src/data/semestres/index.ts`.

## Funcionalidades

### Fluxograma (`/`)
- Disciplinas por período, com destaque dos pré-requisitos e do que cada uma destrava
- Status de cada disciplina: disponível, concluída, cursando ou bloqueada
- Desmarcar uma disciplina desmarca em cascata o que dependia dela, com opção de manter
- Escolha, troca e remoção de eletivas nas vagas
- Marcação de um período inteiro
- Contador de créditos por categoria
- Exportação do fluxograma como imagem

### Montar Grade (`/grade`)
- Horários separados por semestre (2026.2 e 2027.1), cada um com as próprias grades
- Até 3 grades (A, B e C), renomeáveis
- Situação de cada disciplina a partir do fluxograma (concluída, cursando, liberada ou o que falta), com o filtro "Só o que posso cursar"
- Detecção de conflito de horário e de turma repetida
- Filtro por período, eletivas e PPGI (mestrado e doutorado)
- Eletivas livres criadas pelo usuário (2h ou 4h)

### Atividades Complementares (`/atividades-complementares`)
- Lançamento de atividades com conversão automática em horas
- Teto por categoria e meta de 90h (ICPX06)
- O pedido oficial continua sendo feito por e-mail à COAC

### Sobre (`/sobre`)
- Instruções de uso, legenda de cores e créditos


## Próximos passos

- Exportar e importar o progresso entre navegadores
- Gerar o resumo de atividades complementares para a COAC
- Validar automaticamente os dados dos semestres (códigos, horários, turmas)
- Expandir o projeto para meu TCC, generalizando o modelo curricular para outros cursos da UFRJ