# Arquitetura do protótipo BTI+

Contrato técnico compartilhado entre os épicos do [roadmap](Roadmap%20do%20protótipo%20BTI+.md). Regras visuais em [DESIGN.md](../DESIGN.md). Cada épico só altera os arquivos que são dele (seção "Dono dos arquivos"); mudanças em arquivos de outro épico devem ser mínimas e justificadas.

## Stack

- Vite + React 19, **JavaScript** (`.jsx`/`.js`, sem TypeScript)
- Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn/ui (componentes em `src/components/ui/`, alias `@/` → `src/`)
- React Router (`react-router-dom`), Zustand com `persist` (localStorage, chave `btiplus-store`)
- React Flow (`@xyflow/react`) no mapa, `lucide-react` nos ícones
- Testes de navegador com Playwright (`@playwright/test`), em `e2e/`

## Estrutura

```
src/
  main.jsx, App.jsx, routes.jsx      # E1: roteamento e rotas protegidas
  index.css                          # E1: tokens do DESIGN.md
  components/ui/                     # shadcn/ui (qualquer épico pode adicionar componentes com o CLI)
  components/layout/                 # E1: AppLayout, Sidebar, Header
  components/common/                 # E1: CourseCard, StatusBadge, ProgressBar, StatCard, EmptyState, PageHeader, PathChip
  data/                              # E2: matrizes.json, componentes.json, pes.json (cópia de docs/dados), alunos.js, seed.js
  lib/status.js                      # E1: situação → rótulo, ícone, classes (DESIGN.md §2)
  lib/requisitos.js                  # E2: avaliação de expressões E/OU com equivalências
  lib/progresso.js                   # E2: situação de cada disciplina, progresso do aluno, progresso em caminhos
  lib/format.js                      # E1: tituloCaixa(nome), formatarCH(h), etc.
  store/index.js                     # E1: cria a store (combina os slices) com persist e resetDemo()
  store/slices/sessao.js             # E1 cria; E3 completa
  store/slices/catalogo.js           # E1 cria; E9 completa (editar, incluir, arquivar, limite)
  store/slices/alunos.js             # E1 cria; E4 (histórico/consentimento), E7 (foco) completam
  store/slices/planejamento.js       # E1 cria; E8 completa
  pages/login/                       # E3
  pages/vinculo/                     # E3
  pages/historico/                   # E4
  pages/painel/                      # E5
  pages/mapa/                        # E6
  pages/caminho/                     # E7
  pages/planejamento/                # E8
  pages/matriz/                      # E9
e2e/                                 # testes Playwright: um arquivo por épico (e1.spec.js, e3.spec.js, ...)
```

E1 cria **todas** as rotas e páginas como placeholders, para que nenhum outro épico precise editar `routes.jsx` ou a barra lateral.

## Rotas

| Rota | Página | Perfil |
| --- | --- | --- |
| `/login` | Login com "Entrar como…" | público |
| `/vinculo` | Verificação de vínculo (primeiro acesso) | aluno |
| `/` | Painel | aluno |
| `/mapa` | Mapa de pré-requisitos | aluno |
| `/caminho` | Caminho de foco | aluno |
| `/planejamento` | Planejamento | aluno |
| `/historico` | Histórico acadêmico | aluno |
| `/matriz` | Administração da matriz | admin |

Sem sessão → `/login`. Admin entrando em rota de aluno → `/matriz`. Aluno sem vínculo verificado → `/vinculo`.

## Modelo de dados da store

```js
{
  sessao: { perfilId: null | 'admin' | '<alunoId>' },
  catalogo: {
    componentes: { [codigo]: { codigo, nome, ch, tipo, preRequisitos, coRequisitos, equivalencias, idSigaa, arquivada: false } },
    matrizes: { geral: Matriz, es: Matriz, cc: Matriz },   // formato de docs/dados/matrizes.json, indexado por id
    pes: [CampoDoSaber],                                  // docs/dados/pes.json → camposDoSaber
    limiteChPeriodo: 480,
  },
  alunos: {
    [alunoId]: {
      id, nome, matricula, curso: 'BTI', avatar: 'iniciais',
      matrizId: 'geral' | 'es' | 'cc',
      certificados: ['inteligencia-artificial', ...],     // ids de pes.camposDoSaber
      vinculoVerificado: boolean,
      consentimentoLGPD: boolean,
      ultimaSincronizacao: ISOString | null,
      historico: [{ codigo, periodo: '2024.1', situacao: 'aprovado' | 'reprovado' | 'andamento', media?: number }],
      atividadesComplementares: [{ descricao, ch }],
      plano: [{ periodo: '2027.1', disciplinas: [codigo] }],
    },
  },
}
```

- Expressões (`preRequisitos`, `coRequisitos`, `equivalencias`): `null`, `'CODIGO'` ou `{ op: 'E' | 'OU', args: [...] }`.
- `resetDemo()` restaura tudo a partir de `src/data/seed.js` (exporta `criarEstadoInicial()`).
- Período atual do protótipo: **2026.2**. Planejamento começa em 2027.1.

## Situações (chaves usadas em todo o app)

`'aprovada' | 'andamento' | 'liberada' | 'bloqueada' | 'reprovada' | 'planejada'`, conforme DESIGN.md §2. `lib/status.js` mapeia cada uma para rótulo, ícone lucide e classes Tailwind. `lib/progresso.js` calcula qual se aplica.

## API de `lib/` (E2)

```js
// requisitos.js
cumpreCodigo(codigo, aprovadasSet, componentes) -> boolean        // considera equivalências nos dois sentidos
avaliarExpressao(expr, aprovadasSet, componentes) -> boolean
codigosFaltantes(expr, aprovadasSet, componentes) -> string[][]  // grupos alternativos do que falta, p/ mensagens
// progresso.js
aprovadasDoAluno(aluno) -> Set<codigo>
situacaoDisciplina(codigo, aluno, catalogo) -> situação
progressoAluno(aluno, catalogo) -> { chTotal, chMinima, percentual, obrigatoria:{cumprida,total}, optativa:{cumprida,minima}, complementar:{cumprida,minima}, emAndamento:[codigo] }
progressoCaminho(aluno, caminho, catalogo) -> { chCumprida, chMinima, obrigatoriasFaltando:[codigo], percentual }  // caminho = {tipo:'enfase', id} | {tipo:'pes', id}
```

## Testes e verificação visual

- `npm run dev` sobe em `http://localhost:5173`. `npm run build` deve passar sem erros.
- `npx playwright test` roda `e2e/`. Cada épico adiciona `e2e/eN.spec.js` com o fluxo do seu "pronto quando" e salva capturas em `e2e/screenshots/eN-*.png` (desktop 1440×900 e, quando fizer sentido, celular 390×844).
- Quem implementa um épico **abre as capturas** e confere contra o DESIGN.md: cores dos tokens, Hind, selos com ícone + texto, contraste, espaçamentos. Corrige o que estiver fora.
- Helper `e2e/helpers.js` (E1): `entrarComo(page, perfilId)` e `resetarDados(page)`.

## Notas de implementação (E1 e E2 entregues)

**Store (`@/store`):** `useStore`, `ADMIN`, `useAlunoAtivo()`, `usePerfilAtivo()` → `{ tipo: 'admin'|'aluno', id, nome, aluno }`. Ações: `entrar(perfilId)`, `sair()`, `atualizarAluno(id, patch)`, `atualizarComponente(codigo, patch)`, `definirLimiteChPeriodo(h)`, `definirPlano(alunoId, plano)`, `resetDemo()` (também zera a sessão). Ao mudar o formato dos dados/seed, incremente `VERSAO_DADOS` em `store/index.js`. A store fica em `window.btiStore` para testes.

**Rotas:** `routes.jsx` exporta `itensNavegacao`; ninguém precisa editar a sidebar. `/login` e `/vinculo` ficam fora do layout.

**Componentes comuns (`@/components/common`):** `StatusBadge({situacao, porEquivalencia?, rotulo?})`, `CourseCard({codigo, nome, ch, nivel, tipo, situacao, porEquivalencia, caminho:'es'|'cc'|'pes', compacto, selecionado, onClick, children})` (aplica `tituloCaixa` sozinho), `ProgressBar({valor, max, rotulo, textoValor, mostrarValor, corClasse, segmentos, formatarSegmento})`, `StatCard({rotulo, valor, contexto, icone, progresso})`, `EmptyState({icone, titulo, descricao, acao})`, `PageHeader({titulo, descricao, acoes})`, `PathChip({caminho, rotulo?})`.

**`lib/status.js`:** `SITUACOES[chave]` → `{rotulo, icone, texto, fundo, borda, badge, cartao, cor}` (`cor` = hex para o React Flow), `ORDEM_SITUACOES`, `ICONE_EQUIVALENCIA`, `infoSituacao()`, `CAMINHOS[es|cc|pes]`, `infoCaminho()`. **`lib/format.js`:** `tituloCaixa`, `formatarCH`, `formatarNumero`, `formatarPercentual`, `iniciais`, `nomeMatriz`, `formatarNivel`.

**`lib/requisitos.js`:** `cumpreCodigo`, `avaliarExpressao`, `codigosFaltantes(expr, aprovadas, componentes, preferidos?) → string[][]`, `descreverFaltantes(grupos) → "Falta cursar IMD0029 ou equivalente"`, `comoCumpre`, `codigosDaExpressao`, `indexarComponentes`.

**`lib/progresso.js`:** `PERIODO_ATUAL = '2026.2'`, `aprovadasDoAluno`, `ultimaTentativa`, `emAndamentoDoAluno`, `periodoPlanejado`, `situacaoDisciplina`, `analisarRequisitos(codigo, aluno, catalogo, {aprovadasExtras, simultaneas}) → {preOk, coOk, faltaPre, faltaCo}`, `podePlanejar(codigo, aluno, catalogo, opcoes?)`, `codigoEquivalenteCursado`, `disciplinasDaMatriz(matrizId, catalogo, {incluirArquivadas})`, `progressoAluno(aluno, catalogo) → {chTotal, chMinima, percentual, obrigatoria:{cumprida,total,faltando}, optativa:{cumprida,minima,eletivas}, complementar:{cumprida,minima}, emAndamento, chEmAndamento}`, `progressoCaminho(aluno, {tipo:'enfase'|'pes', id}, catalogo) → {chCumprida, chMinima, obrigatoriasFaltando, percentual, concluido, ...}`.

**Dados:** alunos `ana` (início, sem vínculo/consentimento, histórico vazio — o histórico de exemplo vem de `historicoExemplo('ana')` em `src/data/historicosExemplo.js`), `bruno` (ES, meio, sincronização antiga), `carla` (CC, fim, plano 2027.1). **Ids do PES têm acento**, como em `pes.json`: `'inteligência-artificial'`, `'ciência-de-dados'` etc.

**Testes (`e2e/helpers.js`):** `entrarComo(page, perfilId, {verificarVinculo = true})`, `resetarDados(page)`, `listarAlunos(page)`, `esperarStore(page)`, `capturar(page, nome, opcoes)`, `DESKTOP`, `CELULAR`.

## Notas do E10 (polimento)

- **Componentes:** `AvisoSemHistorico({mensagem})` em `@/components/common` (aviso info com "Enviar histórico", usado no mapa, no caminho e no planejamento quando o aluno ainda não enviou o histórico; o painel usa `EmptyState`). `ProgressBar` aceita `rotuloAcessivel` quando não há rótulo visível. O botão "Restaurar dados de demonstração" também fica na tela de entrada.
- **Alvos de toque:** `Button`, `Input` e `SelectTrigger` têm `max-md:min-h-11` (44px abaixo de 768px); botões e links próprios das páginas usam `min-h-10 max-md:min-h-11`.
- **Carregamento:** etapas encenadas mostram `Loader2` no passo em curso e, no envio do histórico, um `Skeleton` no formato do resumo.
- **Testes:** `e10-auditoria.spec.js` (capturas `e10-*`, axe, fonte, mono, selos, rolagem, alvos de 44px, teclado), `e10-pronto.spec.js` (critérios de pronto do E4 e do E7) e `e10-roteiro.spec.js` (roteiro de demonstração). `PREVIEW=1 npx playwright test` (ou `npm run test:roteiro`) roda o roteiro contra a build de produção (`npm run build` + `vite preview` na porta 4173). `actionTimeout` de 15s faz o teste falhar rápido quando um elemento não aparece.
