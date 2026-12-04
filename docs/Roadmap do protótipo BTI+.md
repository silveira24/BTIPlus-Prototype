# Roadmap do protótipo BTI+

Dec 4, 2026 · @Silveira

## Contexto e premissas

O protótipo mostra o núcleo da versão 0.1 do BTI+ em **4 dias de trabalho**, com apresentação no dia seguinte (08/12/2026). É um app React que roda só no navegador, com dados mockados e alterações salvas no localStorage. Ele cobre os casos de uso UC 01 a UC 13 da especificação, em versão simplificada. O roadmap diz **o que** precisa ser feito, não **quem** faz: as tarefas são pegas por quem estiver livre, respeitando as dependências.

- **Escopo:** acesso, histórico, progresso, pré-requisitos, caminho de foco (ênfase e certificados do PES), planejamento de semestres e uma tela simples de matriz para o Administrador. Comunidade e moderação ficam fora.
- **Perfis:** tela de login falsa com "Entrar como…" para alunos de exemplo e para o Administrador, com troca rápida durante a apresentação.
- **Dados:** matrizes reais do BTI, com pré-requisitos, equivalências e certificados do PES já extraídos em `docs/dados/` (ver abaixo), e alunos fictícios em fases diferentes do curso.
- **Histórico:** upload simulado de PDF, com as etapas de validação encenadas, e opção de trocar de aluno de exemplo.
- **Stack (decidida):** Vite, React e **JavaScript** (sem TypeScript), Tailwind, shadcn/ui, **Zustand** com `persist` no localStorage, React Router e **React Flow** para o mapa de pré-requisitos.
- **Telas:** desenhadas direto no código, sem protótipo no Figma antes.
- **Publicação:** Vercel.
- **Sem backend:** não há autenticação real nem integração com o SIGAA; um botão restaura os dados de demonstração.
- **Visual:** a tela principal é um painel com o estado atual do aluno, como a equipe descreveu na entrevista.

### Matrizes usadas

Todas com entrada em vigor em 2019.1, extraídas do SIGAA (pasta `docs/`):

| Matriz | Arquivo | Obrigatória | Optativa mínima |
| --- | --- | --- | --- |
| BTI geral (código 03, MT) | `Dados da Estrutura Curricular.pdf` | 1260h | 1200h |
| Ênfase em Desenvolvimento de Software (código 02, MT) | `Dados da Estrutura Curricular - ES.pdf` | 2100h | 360h |
| Ênfase em Computação (código 03, MT) | `Dados da Estrutura Curricular - CC.pdf` | 2160h | 300h |

Regras comuns às três: carga horária mínima de 2600h, 140h de atividades complementares, no máximo 240h de componentes eletivos, **no máximo 480h por período letivo** e prazo de 7 a 10 semestres.

Os PDFs não trazem pré-requisitos, co-requisitos nem equivalências. Esses dados foram buscados na página pública de cada componente no SIGAA. O resultado está pronto em `docs/dados/` (formato e lacunas em `docs/dados/README.md`):

- `matrizes.json`: as três matrizes, com regras de carga horária e os componentes de cada uma. Os totais de carga obrigatória batem com os PDFs (1260h, 2100h e 2160h).
- `componentes.json`: 366 componentes com pré-requisitos, co-requisitos e equivalências, em expressões `E`/`OU`.
- `pes.json`: certificados do PES.

Regra importante para o app: **um pré-requisito vale como cumprido quando o aluno cursou o componente ou um equivalente**. Por exemplo, EST0323 (Computação) exige MAT0311, que é cumprida por IMD0024 (Cálculo I).

### Certificados (PES)

Os certificados do BTI são os campos do saber do **Programa de Estudos Secundários (PES/IMD)**. Cada um exige uma carga horária mínima em componentes da sua estrutura, com algumas disciplinas obrigatórias:

| Campo do saber | CH mínima | Obrigatórias |
| --- | --- | --- |
| Bioinformática | 420h | ICE1024, IMD0605, DBQ0048, ICE1047, IMD0609 |
| Ciência de Dados | 360h | IMD1151, IMD3003 |
| Informática Educacional | 360h | IMD0523, IMD0531 |
| Inovação e Empreendedorismo | 300h | IMD1301, IMD1307 |
| Inteligência Artificial | 360h | IMD3002, IMD1114 |
| Internet das Coisas | 300h | IMD0902, IMD0904, IMD0907 |
| Jogos Digitais | 360h | IMD0801, IMD0811 |

Sistemas de Informações Gerenciais (360h) aparece no site, mas sem estrutura publicada, e fica de fora. Os sete campos entram nos dados. Na demonstração, a sugestão é destacar **Inteligência Artificial** e **Ciência de Dados**: elas compartilham disciplinas (IMD3002, IMD3003, IMD1112, IMD1113), o que deixa a comparação mais interessante.

## Visão geral dos épicos

São 10 épicos, somando cerca de 18 dias-pessoa. Com 4 a 5 pessoas em 4 dias (16 a 20 dias-pessoa), o plano fica justo, sem folga: a ordem de corte abaixo diz o que sai primeiro se atrasar. Tamanhos: P = até 1 dia-pessoa, M = 1,5 a 2, G = 3.

| Épico | O que entrega | Casos de uso | Prioridade | Tamanho | Depende de |
| --- | --- | --- | --- | --- | --- |
| E1 Fundação do app | Projeto, layout, rotas, store Zustand com localStorage | — | Essencial | M | — |
| E2 Dados mockados | Carregar `docs/dados/` na store, alunos e históricos de exemplo | Base dos UCs 03 a 13 | Essencial | P | — |
| E3 Acesso e perfis | Login falso, seletor de perfil, verificação de vínculo encenada | UC 01, UC 02 | Essencial | P | E1, E2 |
| E4 Histórico acadêmico | Consentimento, upload simulado de PDF, resumo da sincronização | UC 03, UC 04 | Essencial | M | E2, E3 |
| E5 Painel de progresso | Tela principal com percentuais, grade por situação e detalhe da disciplina | UC 05 | Essencial | G | E1, E2 |
| E6 Mapa de pré-requisitos | Grafo de pré e co-requisitos com React Flow | UC 06 | Importante | M | E1, E2 |
| E7 Caminho de foco | Escolha de ênfase (ES ou CC) e certificados do PES, comparação lado a lado | UC 07, UC 08 | Importante | M | E5 |
| E8 Planejamento de semestres | Montagem dos próximos semestres com validações | UC 09, UC 10, UC 11 | Essencial | G | E2, E5 |
| E9 Administração da matriz | Listar, editar e arquivar disciplinas, com reflexo no aluno | UC 12, UC 13 | Importante | M | E1, E2 |
| E10 Polimento e apresentação | Ajustes finais, roteiro de demonstração e publicação na Vercel | RNF 01 a RNF 03 | Essencial | P | Todos |

**Ordem de corte se faltar tempo:** (1) arrastar e soltar no planejamento, fica só com botões; (2) comparação lado a lado do E7; (3) E9 reduzido a editar disciplina, sem inclusão nem verificação de ciclo; (4) E6 reduzido a uma lista "pré-requisitos / libera" no detalhe da disciplina; (5) responsividade no celular.

## Status da implementação

Atualizado em 04/12/2026. **Roadmap concluído:** os 10 épicos estão implementados na `main` e o protótipo está publicado em https://bti-plus-prototype.vercel.app.

| Épico | Status | Commit | Como foi verificado |
| --- | --- | --- | --- |
| E1 Fundação do app | Concluído | `c550ea2` | `e2e/e1.spec.js`: rotas, perfis, dado gravado sobrevive ao recarregar, gaveta no celular |
| E2 Dados mockados | Concluído | `1d51fe0` | `npm run validar-dados`: 738 verificações ok; Ana 0% → 8%, Bruno 47%, Carla 85% |
| E3 Acesso e perfis | Concluído | `8f14ce0` | `e2e/e3.spec.js`: login encenado, vínculo no primeiro acesso, erro de outro curso, troca de perfil sem perda de dados |
| E4 Histórico acadêmico | Concluído | `92b9f29` | `e2e/e4.spec.js` e `e10-pronto.spec.js`: termo LGPD, envio encenado, erro de documento não autenticado, painel, mapa e planejamento atualizados |
| E5 Painel de progresso | Concluído | `66ed9e4` | `e2e/e5.spec.js`: números comparados com `progressoAluno`, grade, filtros, detalhe, selo por equivalência, estado vazio |
| E6 Mapa de pré-requisitos | Concluído | `4bd934c` | `e2e/e6.spec.js`: o que falta em toda disciplina bloqueada bate com `analisarRequisitos`; seleção e teclado |
| E7 Caminho de foco | Concluído | `3376993` | `e2e/e7.spec.js` e `e10-pronto.spec.js`: troca de ênfase e certificados muda painel e planejamento; comparação IA × Ciência de Dados |
| E8 Planejamento de semestres | Concluído | `c8df44b` | `e2e/e8.spec.js`: inclusão inválida bloqueada, limite de carga, aviso de dependentes, plano até o fim do curso, persistência |
| E9 Administração da matriz | Concluído | `f5a335d` | `e2e/e9.spec.js`: edição, inclusão, arquivamento, bloqueio de ciclo e limite refletidos no aluno |
| E10 Polimento e apresentação | Concluído | `66a1f1f` | `e10-auditoria.spec.js` (todas as telas, desktop e celular, axe sem violações); `e10-roteiro.spec.js` passa na build de produção local e **na versão publicada** (`npm run test:publicado`) |

**Resultado final:** `npm run build` ok, 61 testes Playwright passando juntos e o roteiro de ponta a ponta passando em `vite preview` e em https://bti-plus-prototype.vercel.app.

**Publicação e pendências:**

- [x] Publicar na Vercel: https://bti-plus-prototype.vercel.app
- [x] Rodar o roteiro na URL publicada (`npm run test:publicado`).
- [ ] Ensaiar a apresentação com o [Roteiro de demonstração](Roteiro%20de%20demonstração.md).

**Decisões tomadas na implementação:**

- O histórico é considerado desatualizado depois de 90 dias.
- Atividades complementares não impedem "Plano conclui o curso"; aparecem como nota.
- O Administrador vê só "Matriz" na navegação.
- "Restaurar dados de demonstração" também fica na tela de login, como plano B da apresentação.

Detalhes técnicos: [ARQUITETURA.md](ARQUITETURA.md) e [README](../README.md).

## Detalhamento dos épicos

Cada épico lista as telas, as funcionalidades e o critério de pronto usado na apresentação.

### E1 Fundação do app

Deixa a base pronta para que as outras tarefas andem em paralelo a partir da tarde do dia 1.

- **Telas:** layout com barra lateral (Painel, Mapa, Caminho de foco, Planejamento, Histórico; Matriz para o Administrador), cabeçalho com o perfil ativo e botão de trocar perfil.
- **Funcionalidades:** projeto Vite + React em JavaScript com Tailwind e shadcn/ui, React Router, rotas protegidas por perfil, tema visual do BTI+, componentes comuns (cartão de disciplina, selo de situação, barra de progresso, aviso).
- **Dados:** store Zustand com `persist` no localStorage, ações de leitura e escrita por entidade e o botão "Restaurar dados de demonstração".
- **Pronto quando:** qualquer pessoa da equipe cria uma tela nova, lê e grava dados na store e vê a alteração sobreviver a um recarregamento da página.

### E2 Dados mockados

Carrega os dados reais do BTI e cria os alunos fictícios que alimentam todas as telas. A extração já foi feita, então o trabalho aqui é integrar e montar os alunos.

- **Matrizes, requisitos e PES:** importar `docs/dados/matrizes.json`, `componentes.json` e `pes.json` na store. Escrever uma função `requisitoCumprido(expressao, aprovadas)` que avalia as expressões `E`/`OU` considerando as equivalências. Ela é usada pelo painel, pelo mapa e pelo planejamento.
- **Alunos de exemplo:** três alunos, um no início do curso (sem ênfase), um no meio e um perto do fim (um em ES e outro em CC), cada um com histórico (aprovado, reprovado, em andamento) e atividades complementares. Ao menos um deles deve ter progresso em um certificado do PES, e um deve ter cursado um componente equivalente (código antigo) para mostrar a regra de equivalência.
- **Formato:** arquivos JSON carregados na store na primeira execução, no formato descrito em `docs/dados/README.md`.
- **Pronto quando:** os três alunos aparecem com percentuais diferentes e coerentes, e nenhum pré-requisito aponta para uma disciplina inexistente.

### E3 Acesso e perfis (UC 01, UC 02)

Encena a entrada com a conta institucional sem autenticação real.

- **Telas:** login com o botão "Entrar com conta institucional" e a lista "Entrar como…" (três alunos e o Administrador); tela de verificação de vínculo no primeiro acesso.
- **Funcionalidades:** sessão salva no localStorage, troca de perfil a qualquer momento, verificação de vínculo encenada (enviar atestado, "consultando o SIGAA", vínculo confirmado) e um caso de erro demonstrável (aluno de outro curso).
- **Pronto quando:** dá para entrar como qualquer perfil, sair e trocar de perfil sem perder os dados de cada aluno.

### E4 Histórico acadêmico (UC 03, UC 04)

Mostra como o histórico entra no sistema e atualiza o progresso.

- **Telas:** termo de consentimento LGPD, envio do PDF, etapas de validação, resumo das alterações.
- **Funcionalidades:** aceitar o termo uma vez; escolher qualquer PDF e ver as etapas encenadas (ler o código de autenticação, consultar o SIGAA, extrair as disciplinas); carregar o histórico de exemplo; caso de erro com documento não autenticado; aviso de histórico desatualizado no painel.
- **Dados:** consentimento, data da última sincronização e histórico de cada aluno.
- **Pronto quando:** depois do envio, o painel, o mapa e o planejamento mostram o histórico novo.

### E5 Painel de progresso (UC 05)

É a tela principal e a primeira coisa que a banca vê.

- **Telas:** painel com percentual de conclusão, carga horária por tipo de componente (obrigatória, optativa, complementar), atividades complementares (concluída e pendente) e disciplinas em andamento; grade da matriz por nível com cores por situação; painel lateral com o detalhe da disciplina.
- **Funcionalidades:** filtros por tipo e situação, destaque das disciplinas da ênfase escolhida, estado vazio para aluno sem histórico.
- **Pronto quando:** os três alunos de exemplo mostram painéis diferentes e os números batem com o histórico.

### E6 Mapa de pré-requisitos (UC 06)

Torna visível o que libera o quê.

- **Telas:** grafo da matriz com React Flow, com as obrigatórias dispostas em colunas por nível e nós coloridos por situação (cumprida, liberada, bloqueada).
- **Funcionalidades:** selecionar uma disciplina e destacar seus pré-requisitos e o que ela libera; diferença visual entre pré e co-requisito; equivalência conta como cumprida.
- **Pronto quando:** ao clicar em uma disciplina bloqueada, o aluno vê exatamente o que falta para cursá-la.

### E7 Caminho de foco (UC 07, UC 08)

Deixa o aluno escolher para onde quer ir no curso: uma ênfase (matriz geral, Desenvolvimento de Software ou Computação) e um ou mais certificados do PES.

- **Telas:** lista das ênfases e dos certificados do PES, com quanto o aluno já cumpriu de cada um (carga horária e obrigatórias do campo); comparação lado a lado de duas ou mais opções (carga que falta, disciplinas em comum, disciplinas que faltam).
- **Funcionalidades:** escolher a ênfase e os certificados, aviso ao trocar de ênfase, recálculo do progresso e do destaque no painel e no planejamento.
- **Dados:** ênfase e certificados de cada aluno.
- **Pronto quando:** trocar a ênfase ou o certificado muda o que o painel e o planejamento destacam. A comparação (UC 08) é a primeira a sair se faltar tempo.

### E8 Planejamento de semestres (UC 09, UC 10, UC 11)

É a funcionalidade mais interativa do protótipo.

- **Telas:** colunas por semestre futuro e lista de disciplinas disponíveis, priorizando a ênfase e os certificados escolhidos.
- **Funcionalidades:** criar semestres e adicionar ou remover disciplinas com botões (arrastar e soltar só se sobrar tempo); validação de pré e co-requisitos com mensagem do que falta; validação do limite de 480h por semestre; carga horária do semestre, acumulada e restante; aviso ao remover uma disciplina de que outras dependem.
- **Dados:** planejamento de cada aluno.
- **Pronto quando:** dá para planejar até o fim do curso, as regras impedem inclusões inválidas e o plano sobrevive a um recarregamento.

### E9 Administração da matriz (UC 12, UC 13)

Mostra que o Diretório Acadêmico mantém a matriz.

- **Telas:** tabela de disciplinas com busca; formulário de edição (nome, carga horária, tipo, pré e co-requisitos); configuração do limite de carga horária.
- **Funcionalidades:** incluir e editar disciplina, impedir dependência circular de pré-requisitos, arquivar disciplina sem apagá-la.
- **Pronto quando:** uma alteração feita como Administrador aparece ao entrar como aluno.

### E10 Polimento e apresentação

Garante que a demonstração funcione do começo ao fim.

- **Funcionalidades:** publicação na Vercel (configurar logo no dia 1 e publicar a cada marco, não só no fim), ajustes de acessibilidade básicos (contraste, foco, rótulos), estados de carregamento e vazios, layout responsivo do painel e do planejamento se der tempo.
- **Roteiro:** uma sequência de demonstração de 5 a 10 minutos, ensaiada, usando os alunos de exemplo.
- **Pronto quando:** o roteiro roda do começo ao fim na versão publicada, depois de restaurar os dados de demonstração.

## Sequência nos 4 dias

As tarefas de cada dia podem ser feitas em paralelo; o que importa é fechar o marco do fim do dia.

| Dia | O que precisa ser feito | Marco ao fim do dia |
| --- | --- | --- |
| 1 | E1 completo; E2: carregar `docs/dados/` na store, escrever a avaliação de pré-requisitos com equivalências e montar os alunos de exemplo; projeto publicado na Vercel; começar E3 e o esqueleto do E5 | **Base pronta:** layout, rotas, store com localStorage e as três matrizes carregadas |
| 2 | E3 e E4 completos; E5 com números e grade; E8 com semestres, inclusão e remoção; começar E6 e E9 | **Fluxo do aluno:** entrar como aluno, enviar o histórico e ver o painel atualizado |
| 3 | E5 e E8 com todas as validações; E7; E6 e E9 na versão possível (aplicar a ordem de corte) | **Escopo congelado:** nada novo entra depois daqui |
| 4 | Correções, polimento (E10), publicação final na Vercel, escrita e ensaio do roteiro | **Pronto para apresentar** em 08/12 |

## Fora do escopo do protótipo

Tudo que é da versão 1.x, depende de backend ou não cabe em 4 dias fica de fora:

- Comunidade: fórum de dúvidas, grupos de estudo, materiais, avaliação de dificuldade e perfil colaborador (UC 14 a UC 22).
- Moderação: denúncias, remoção, punição, destaque, mediação e escolha de moderadores (UC 23 a UC 31).
- Certificado de Sistemas de Informações Gerenciais, que não tem estrutura publicada, e emissão ou solicitação de certificados do PES.
- Autenticação real com a conta institucional, leitura real de PDF e integração com o SIGAA.
- Notificações, versionamento da matriz e recálculo de planejamentos de outros alunos após uma mudança na matriz.
- Validação de choque de horário, que também está fora do sistema final.

## Decisões tomadas

- [x] **Matriz:** BTI geral (código 03, 2019.1) e as ênfases em Desenvolvimento de Software (código 02) e Computação (código 03), a partir dos PDFs do SIGAA em `docs/`.
- [x] **Pré-requisitos e equivalências:** extraídos da página pública de cada componente no SIGAA, em `docs/dados/componentes.json`.
- [x] **Certificados:** os campos do saber do PES/IMD, extraídos do site do IMD em `docs/dados/pes.json`. Os sete entram nos dados; a demonstração destaca Inteligência Artificial e Ciência de Dados.
- [x] **Prazo:** apresentação em 4 dias. O roadmap não atribui tarefas a pessoas, só define o que precisa ser entregue.
- [x] **Stack:** React com JavaScript, Zustand e React Flow (mais Vite, Tailwind e shadcn/ui).
- [x] **Publicação:** Vercel.
- [x] **Design:** telas desenhadas direto no código, sem Figma.

## Pontos em aberto

Nenhum que bloqueie o início. As lacunas dos dados (poucas optativas e componentes de pós-graduação sem requisitos) estão listadas em `docs/dados/README.md` e não afetam a demonstração.
