# BTI+ (protótipo)

Protótipo navegável do **BTI+**, um app para alunos do Bacharelado em Tecnologia da Informação (BTI) do IMD/UFRN acompanharem o progresso no curso: histórico, percentual de conclusão, pré-requisitos, ênfase e certificados do PES e planejamento dos próximos semestres. O Diretório Acadêmico mantém a matriz curricular.

É um protótipo acadêmico: roda só no navegador, com as matrizes reais do BTI (2019.1) e alunos fictícios. Não há backend, autenticação real nem integração com o SIGAA; o login, a verificação de vínculo e o envio do histórico são encenados, e os dados ficam no `localStorage`. Cobre os casos de uso UC 01 a UC 13 em versão simplificada.

## Documentação

- [Roadmap do protótipo](docs/Roadmap%20do%20protótipo%20BTI+.md): escopo, épicos E1 a E10 e critérios de pronto
- [Arquitetura](docs/ARQUITETURA.md): estrutura, rotas, modelo de dados da store e API de `lib/`
- [DESIGN.md](DESIGN.md): cores (identidade do IMD), tipografia, componentes e acessibilidade
- [Roteiro de demonstração](docs/Roteiro%20de%20demonstração.md): passo a passo de 5 a 10 minutos para a apresentação
- [Dados](docs/dados/README.md): origem e formato das matrizes, componentes e certificados do PES

## Stack

Vite, React 19 e JavaScript (sem TypeScript), Tailwind CSS v4, shadcn/ui (Radix), Zustand com `persist`, React Router, React Flow (`@xyflow/react`) no mapa de pré-requisitos, `lucide-react` nos ícones. Testes de navegador com Playwright e `@axe-core/playwright`.

## Como rodar

Requer Node.js 20 ou mais novo.

```bash
npm install
npm run dev        # http://localhost:5173
```

Na tela de entrada, use **Entrar como…** para escolher um perfil:

| Perfil | Situação |
| --- | --- |
| Ana Beatriz Souza Lima | Início do curso, primeiro acesso: passa pela verificação de vínculo e ainda não enviou o histórico |
| Bruno Henrique Carvalho | Meio do curso, ênfase em Desenvolvimento de Software, certificado de IA, histórico desatualizado e uma disciplina cumprida por equivalência |
| Carla Menezes Duarte | Perto do fim, ênfase em Computação, plano para 2027.1 que conclui o curso |
| Administrador | Diretório Acadêmico: edita, inclui e arquiva disciplinas e muda o limite de carga por período |

O botão **Restaurar dados de demonstração** (na tela de entrada e na barra lateral) volta tudo ao estado inicial.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento (porta 5173) |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve a build de `dist/` (porta 4173) |
| `npm run test:e2e` | Suíte Playwright inteira contra o servidor de desenvolvimento (sobe o servidor sozinha) |
| `npm run test:roteiro` | Roteiro de demonstração contra a build de produção (`npm run build` + `vite preview`, incluindo recarregar uma rota profunda) |
| `npm run validar-dados` | Confere os dados mockados e a lógica de requisitos e progresso |

## Testes

Os testes ficam em `e2e/`, um arquivo por épico (`e1.spec.js` … `e9.spec.js`), mais:

- `e10-auditoria.spec.js`: captura todas as telas no desktop (1440×900) e no celular (390×844) para os três alunos e o administrador, roda o axe (violações sérias e críticas), e confere fonte Hind, códigos em mono, selos com ícone e texto, rolagem horizontal, alvos de toque de 44px no celular e navegação por teclado.
- `e10-roteiro.spec.js`: executa o roteiro de demonstração do começo ao fim, só pela interface.

```bash
npx playwright install chromium   # na primeira vez
npm run test:e2e                  # suíte inteira, em sequência
npm run test:roteiro              # roteiro na build de produção
```

As capturas de tela ficam em `e2e/screenshots/`.

## Estrutura

```
src/
  main.jsx, App.jsx, routes.jsx   rotas e proteção por perfil
  index.css                       tokens do DESIGN.md (Tailwind v4)
  components/ui/                  shadcn/ui
  components/layout/              AppLayout, Sidebar, Header, restaurar dados
  components/common/              CourseCard, StatusBadge, ProgressBar, StatCard, EmptyState, PageHeader, ...
  data/                           matrizes, componentes, PES, alunos e históricos de exemplo
  lib/                            requisitos (E/OU com equivalências), progresso, situações, formatação
  store/                          Zustand + persist (chave btiplus-store), um slice por entidade
  pages/                          login, vinculo, painel, mapa, caminho, planejamento, historico, matriz
e2e/                              testes Playwright e capturas
docs/                             roadmap, arquitetura, roteiro e dados
```

## Publicar na Vercel

**Versão publicada:** https://bti-plus-prototype.vercel.app (cada push na `main` publica de novo). Para conferir o roteiro nela: `npm run test:publicado`.

O projeto já está configurado (`vercel.json`): framework Vite, `npm run build`, saída em `dist/` e reescrita de todas as rotas para `index.html` (o React Router cuida delas, então recarregar `/planejamento` funciona).

**Opção 1: pelo painel da Vercel (recomendada).** Em [vercel.com/new](https://vercel.com/new), importe o repositório GitHub `silveira24/BTIPlus-Prototype` e clique em **Deploy** sem mudar nada. Cada push na branch `main` publica de novo; cada pull request ganha uma prévia.

**Opção 2: pela linha de comando.**

```bash
npx vercel login     # uma vez por máquina
npx vercel --prod    # publica a pasta atual em produção
```

Depois de publicar, rode o roteiro na versão publicada (seção "Preparação" do [roteiro](docs/Roteiro%20de%20demonstração.md)).
