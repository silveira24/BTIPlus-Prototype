# DESIGN.md: regras visuais do BTI+

Este documento define cores, tipografia e componentes do protótipo. Toda tela nova segue estas regras; se algo não estiver aqui, siga o padrão do shadcn/ui com os tokens abaixo.

## 1. De onde vem a identidade

O BTI é um curso do **Instituto Metrópole Digital (IMD)**. Não existe um manual de identidade visual próprio do BTI, então o BTI+ usa a identidade do **IMD**, extraída do portal do instituto (portal.imd.ufrn.br):

- **Nova marca do IMD:** um gradiente vertical que vai do ciano `#00A1E4` ao azul profundo `#034EA2`, passando por `#018CD4`, `#0276C1`, `#0264B3` e `#0357A9`.
- **Interface do portal:** azul escuro `#255897` para abas ativas e hovers, azuis claros `#3C8CDB` e `#45A3E2` em botões e navegação, texto `#343536`, cinzas `#6D6E70`, `#70706F` e `#95989A`, fundos `#FCFCFC`, `#F2F2F2` e `#EFEFEF`, e rodapé `#091620`.
- **Cores por seção do portal:** cada área tem sua cor, como Ensino `#CF2E29`, Pesquisa `#229272`, Documentos `#E0A300`, Projetos `#4D83C6`, Institucional `#2E3192` e Estudante `#C26222`. O BTI+ reaproveita essas cores para dar significado às situações e aos caminhos de foco.
- **Tipografia:** o portal usa a fonte **Hind**.

O BTI+ é um protótipo acadêmico, não um produto oficial. **Não usamos o logotipo do IMD como marca do app.** Usamos a paleta e a tipografia do IMD para que o app pareça "da casa", com marca própria.

### Princípios

1. **O estado do aluno em primeiro lugar.** A tela fala do progresso do aluno; a marca fica em segundo plano: azul do IMD só na navegação, nas ações principais e em destaques.
2. **Uma cor, um significado.** Cada situação de disciplina tem uma cor fixa, usada igual no painel, no mapa e no planejamento.
3. **A cor nunca fala sozinha.** Toda situação tem também ícone e rótulo em texto.
4. **Denso, mas respirável.** O aluno lida com muitas disciplinas: preferir listas e grades compactas, com espaço generoso entre seções.

## 2. Cores

Todas as combinações de texto abaixo foram verificadas e passam no WCAG AA (contraste ≥ 4,5:1). Onde a cor original do IMD não tem contraste suficiente para texto, a tabela traz uma variação mais escura da mesma cor e indica a original.

### Marca (azuis do IMD)

| Token | Hex | Origem no IMD | Uso |
| --- | --- | --- | --- |
| `imd-blue` | `#034EA2` | Fim do gradiente da nova marca | Cor primária: botões principais, item ativo da navegação, títulos de destaque. Texto branco: 8,0:1 |
| `imd-blue-dark` | `#255897` | "dark-blue" do portal (abas ativas, hover) | Hover e pressionado dos botões primários, anel de foco, links. Sobre branco: 7,2:1 |
| `imd-blue-mid` | `#1A6EA7` | Hover dos botões da navegação | Links secundários e ícones ativos. Sobre branco: 5,5:1 |
| `imd-blue-light` | `#45A3E2` | Botões da navegação do portal | **Só preenchimento e decoração** (gráficos, marcadores). Não usar em texto (2,8:1) |
| `imd-cyan` | `#00A1E4` | Início do gradiente da nova marca | **Só decorativo**: gradiente e a cruz do "BTI+" |
| `imd-blue-50` | `#E3EEFA` | Derivado de `imd-blue` | Fundo de item selecionado e de destaques suaves |
| `imd-gradient` | `linear-gradient(180deg, #034EA2 0%, #0350A4 42%, #0357A9 59%, #0264B3 73%, #0276C1 84%, #018CD4 93%, #00A1E4 100%)` | Gradiente da nova marca, com as paradas originais | Só na tela de login e na faixa do topo da barra lateral. Nunca atrás de texto pequeno |

### Neutros (cinzas do portal do IMD)

| Token | Hex | Origem no IMD | Uso |
| --- | --- | --- | --- |
| `ink` | `#343536` | Texto do `body` do portal | Texto principal. Sobre o fundo: 12:1 |
| `muted` | `#6D6E70` | Títulos secundários do portal | Texto secundário, legendas, carga horária. Sobre branco: 5,1:1 |
| `line` | `#95989A` | Cabeçalhos de cartão do portal | Ícones inativos e linhas decorativas. Não usar em texto pequeno |
| `border` | `#DFDFDF` | Bordas de painéis do portal | Bordas de cartões, tabelas e campos |
| `subtle` | `#EFEFEF` | Blocos de informação do portal | Fundo de áreas desabilitadas e de linhas alternadas |
| `panel` | `#F2F2F2` | Barras laterais do portal | Fundo da barra lateral e de painéis secundários |
| `background` | `#FCFCFC` | Fundo do `body` do portal | Fundo da aplicação |
| `surface` | `#FFFFFF` | — | Cartões, diálogos, popovers |
| `night` | `#091620` | Rodapé do portal | Fundo de elementos escuros pontuais (tooltip, rodapé da tela de login) |

### Situação da disciplina

O conjunto mais importante do app. As mesmas cores valem para o selo de situação, a grade do painel, os nós do mapa e os cartões do planejamento. Cada situação usa a cor de uma seção do portal do IMD.

| Situação | Texto | Fundo | Borda / ícone | Origem no IMD | Ícone (lucide) | Quando |
| --- | --- | --- | --- | --- | --- | --- |
| Aprovada (cumprida) | `#1B7A5F` | `#E6F4EF` | `#229272` | Pesquisa | `CircleCheck` | Aprovado ou cumprido por equivalência |
| Em andamento | `#FFFFFF` | `#034EA2` | `#034EA2` | Marca | `Clock` | Matriculado no semestre atual. **Única situação com fundo cheio** |
| Liberada | `#00699A` | `#E5F6FD` | `#00A1E4` | Ciano da marca | `Unlock` | Pré-requisitos cumpridos, ainda não cursada |
| Bloqueada | `#5A5B5D` | `#EFEFEF` | `#95989A` | Cinzas do portal | `Lock` | Falta pré-requisito |
| Reprovada | `#A8231F` | `#FBE9E8` | `#CF2E29` | Ensino | `CircleX` | Última tentativa reprovada; volta a ser "liberada" para planejar |
| Planejada | `#7A5600` | `#FFF5D6` | `#7A5600`, **tracejada** | Documentos (`#E0A300`, escurecido) | `CalendarPlus` | Está em um semestre futuro do plano |

Disciplinas cumpridas por equivalência usam a cor "Aprovada" com o ícone `ArrowLeftRight` e a legenda "por equivalência (CÓDIGO)".

### Caminhos de foco

| Caminho | Texto | Fundo do chip | Marcador | Origem no IMD |
| --- | --- | --- | --- | --- |
| Ênfase Desenvolvimento de Software | `#2E3192` | `#EBEBF7` | `#2E3192` | Índigo da seção Institucional |
| Ênfase Computação | `#6B6516` | `#F5F4DC` | `#AFA625` | Oliva do menu de Projetos (escurecido para texto) |
| Certificado do PES (qualquer campo) | `#7F406D` | `#F6EAF2` | `#7F406D` | Ameixa das páginas de ensino do portal |

Os caminhos aparecem como **marcador lateral de 3px** e chip com o nome, nunca como fundo inteiro, para não competir com a cor da situação.

### Feedback

| Token | Texto | Fundo | Origem no IMD | Uso |
| --- | --- | --- | --- | --- |
| `success` | `#1B7A5F` | `#E6F4EF` | Pesquisa | Confirmações ("Histórico sincronizado") |
| `warning` | `#9A4A16` | `#FBEEE5` | Estudante (`#C26222`, escurecido) | Avisos não bloqueantes: histórico desatualizado, troca de ênfase, semestre perto do limite |
| `destructive` | `#FFFFFF` | `#CF2E29` | Ensino | Erros e ações destrutivas: pré-requisito faltando, limite de 480h excedido, arquivar disciplina. Texto branco: 5,2:1 |
| `info` | `#034EA2` | `#E3EEFA` | Marca | Dicas e explicações |

## 3. Tipografia

| Papel | Fonte | Por quê |
| --- | --- | --- |
| Interface (títulos e texto) | **Hind** (Google Fonts), pesos 400, 500, 600 e 700 | É a fonte do portal do IMD |
| Códigos de disciplina | Monoespaçada do sistema: `ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace` | Alinha os códigos (`IMD0029`) e facilita a leitura, sem baixar outra fonte |

Carregar no `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

### Escala

| Nome | Tamanho / altura de linha | Peso | Uso |
| --- | --- | --- | --- |
| `display` | 36 / 40 px | 700 | Percentual de conclusão no painel |
| `h1` | 28 / 34 px | 700 | Título da página |
| `h2` | 20 / 28 px | 600 | Título de seção e de cartão grande |
| `h3` | 16 / 24 px | 600 | Título de cartão, nome da disciplina |
| `body` | 15 / 24 px | 400 | Texto corrido |
| `small` | 13 / 20 px | 400–500 | Legendas, carga horária, metadados |
| `code` | 13 / 20 px, mono | 500 | Códigos de disciplina |

Regras:

- Nome de disciplina em **caixa de título**, não em caixa alta como no SIGAA: "Estrutura de Dados Básicas I". Converter na exibição, mantendo o dado original.
- Código sempre antes do nome e em fonte mono: `IMD0029` Estrutura de Dados Básicas I.
- Números que se comparam (carga horária, percentuais) usam `tabular-nums`.
- No máximo dois pesos por cartão.

## 4. Espaço, forma e profundidade

- **Espaçamento:** múltiplos de 4px (escala padrão do Tailwind). Entre seções da página: 32px (`gap-8`); dentro de cartões: 16–24px (`p-4` a `p-6`); entre itens de lista: 8px.
- **Raios:** `--radius: 0.625rem` (10px) para cartões e diálogos; 6px para botões e campos; selos e chips são `rounded-full`.
- **Sombras:** só duas. Cartões em repouso usam borda `border` e nenhuma sombra; elementos flutuantes (diálogo, menu, cartão sendo arrastado, nó selecionado no mapa) usam `shadow-md`.
- **Ícones:** `lucide-react` (o padrão do shadcn/ui), traço de 2px, 16px no texto e 20px em botões e navegação.
- **Largura:** conteúdo com no máximo 1280px; barra lateral fixa de 248px no desktop, que vira menu em gaveta abaixo de 768px.

## 5. Componentes

Use os componentes do shadcn/ui (`Button`, `Card`, `Badge`, `Progress`, `Dialog`, `Sheet`, `Table`, `Tabs`, `Alert`, `Tooltip`, `Select`). Os componentes do BTI+ abaixo são composições deles.

### Layout

- **Barra lateral:** fundo `panel`, borda direita `border`. No topo, a marca "BTI+" sobre faixa de 4px com o `imd-gradient`. Item ativo: fundo `surface`, texto `imd-blue`, barra de 3px `imd-blue` à esquerda (como as abas ativas do portal). Itens: Painel, Mapa, Caminho de foco, Planejamento, Histórico; o Administrador vê também Matriz.
- **Cabeçalho:** 64px, fundo `surface`, borda inferior `border`. Mostra o título da página à esquerda e, à direita, o perfil ativo (avatar com iniciais, nome, matriz) e o botão "Trocar perfil".
- **Marca BTI+:** texto "BTI" em Hind 700, cor `imd-blue`, seguido de um "+" em `imd-cyan`. Sem logotipo desenhado.

### Selo de situação (`StatusBadge`)

`Badge` arredondado com ícone de 14px + rótulo em `small` 500, com as cores da tabela de situação. Exemplo: [✓ Aprovada]. Sempre com texto; nunca só a bolinha colorida.

### Cartão de disciplina (`CourseCard`)

```
┌──────────────────────────────────────────┐
│▌ IMD0029                   [✓ Aprovada]   │  ← marcador lateral = caminho de foco (se houver)
│▌ Estrutura de Dados Básicas I             │
│▌ 60h · 3º nível · Obrigatória             │
└──────────────────────────────────────────┘
```

- Fundo `surface`, borda `border`, raio 10px, `p-4`.
- Linha 1: código em mono `muted` e selo de situação à direita. Linha 2: nome em `h3`. Linha 3: metadados em `small muted`.
- Marcador lateral de 3px na cor do caminho de foco quando a disciplina conta para ele.
- Clicável: abre o detalhe no `Sheet` lateral. Hover: borda `imd-blue-dark`. Foco: anel de 2px `imd-blue-dark`.
- Versão compacta (grade do painel e planejamento): só código, nome em uma linha com reticências e carga horária.

### Indicadores do painel (`StatCard`)

- Número grande em `display`, rótulo em `small muted` acima e contexto abaixo ("1.380 de 2.600h").
- O percentual de conclusão é o primeiro indicador, com barra de progresso.
- Máximo de 4 indicadores por linha.

### Barra de progresso (`Progress`)

- Trilho `subtle`, preenchimento `imd-blue`, altura 8px, totalmente arredondada.
- Com várias partes (obrigatórias, optativas, complementares): segmentos lado a lado em `imd-blue`, `imd-blue-mid` e `imd-blue-light`, com legenda abaixo. São os tons do gradiente da marca.
- Sempre acompanhada do número em texto ("53%").

### Grade da matriz (painel)

Colunas por nível (1º ao 7º), com cartões compactos empilhados e fundo na cor da situação. O cabeçalho da coluna mostra o nível e a carga horária total. Optativas ficam fora da grade, numa lista filtrável abaixo.

### Mapa de pré-requisitos (React Flow)

- **Nó:** cartão compacto (código + nome), 180×56px, fundo, texto e borda da cor da situação.
- **Arestas:** pré-requisito com linha contínua de 1,5px em `#70706F` e seta; co-requisito com linha **tracejada** sem seta; alternativas `OU` com um pequeno nó "ou" circular de 20px onde as arestas se juntam.
- **Seleção:** o nó selecionado ganha borda de 2px `imd-blue-dark` e `shadow-md`. Os pré-requisitos dele e o que ele libera ficam em destaque, com arestas em `imd-blue` de 2px, e o resto cai para 30% de opacidade.
- **Layout:** colunas por nível, da esquerda para a direita. Fundo `background` com pontos (`<Background variant="dots" />`), `<Controls />` no canto inferior esquerdo e legenda das situações no canto superior direito.

### Planejamento de semestres

- Colunas de semestre com 280px de largura, rolagem horizontal. Cabeçalho: "2027.1", carga horária do semestre e mini barra de progresso até 480h.
- Cartões planejados com borda tracejada da situação "Planejada".
- Perto do limite (> 420h), a mini barra fica `warning`; acima de 480h, `destructive` com a mensagem "Limite de 480h por semestre excedido".
- Inclusão inválida: o cartão não entra e aparece um `Alert` `destructive` com o que falta ("Falta cursar IMD0029 ou equivalente").
- Lista de disciplinas disponíveis à direita (320px), com as do caminho de foco primeiro e marcadas com o chip do caminho.

### Caminho de foco

- Cada ênfase ou certificado é um `Card` com nome, chip de cor, barra de progresso (horas cumpridas sobre o mínimo) e lista curta das obrigatórias que faltam.
- Selecionado: borda de 2px na cor do caminho e ícone `Check`.
- Comparação: tabela lado a lado, uma coluna por opção, linhas para carga que falta, obrigatórias que faltam e disciplinas em comum (com fundo `imd-blue-50`).

### Formulários e administração

- Campos do shadcn/ui com rótulo sempre visível acima (nunca só placeholder).
- Tabela de disciplinas com cabeçalho fixo, busca acima e ações por linha em menu `⋯`.
- Disciplina arquivada: linha em `muted` com selo "Arquivada" em `subtle`.
- Ações destrutivas (arquivar, restaurar dados de demonstração) pedem confirmação em `Dialog`.

### Tela de login e etapas encenadas

- Fundo com `imd-gradient` em tela cheia e cartão branco central de 400px.
- Botão principal "Entrar com conta institucional" em `imd-blue`; abaixo, separador "ou" e a lista "Entrar como…" com avatares.
- Etapas encenadas (verificação de vínculo, envio de histórico): lista vertical de passos com ícones de estado (pendente `Circle`, em curso `Loader2` girando, concluído `CircleCheck` na cor "Aprovada", erro `CircleX` na cor "Reprovada"), com ~800ms entre passos.

### Estados vazios e de carregamento

- Vazio: ícone de 40px em `line`, frase curta e uma ação ("Envie seu histórico para ver seu progresso" + botão).
- Carregamento: `Skeleton` do shadcn/ui no formato do conteúdo; nunca spinner de tela cheia.

## 6. Acessibilidade

- Texto com contraste mínimo de 4,5:1 (já garantido pelos tokens). Não usar `imd-cyan`, `imd-blue-light` nem `line` em texto.
- Anel de foco visível em todo elemento interativo: `ring-2 ring-[#255897] ring-offset-2`.
- Situação sempre com ícone e texto, além da cor.
- Alvos de clique de no mínimo 40×40px; no celular, 44px.
- No mapa e no planejamento, toda ação de arrastar tem alternativa por botão.
- `aria-label` em botões só com ícone; `aria-live="polite"` nas mensagens de validação do planejamento.

## 7. Implementação (Tailwind v4 + shadcn/ui)

Colar em `src/index.css`. Os nomes seguem as variáveis do shadcn/ui, então os componentes gerados já saem com as cores do IMD.

```css
@import "tailwindcss";

:root {
  --radius: 0.625rem;

  --background: #FCFCFC;
  --foreground: #343536;
  --card: #FFFFFF;
  --card-foreground: #343536;
  --popover: #FFFFFF;
  --popover-foreground: #343536;
  --primary: #034EA2;
  --primary-foreground: #FFFFFF;
  --secondary: #E3EEFA;
  --secondary-foreground: #034EA2;
  --muted: #EFEFEF;
  --muted-foreground: #6D6E70;
  --accent: #E3EEFA;
  --accent-foreground: #034EA2;
  --destructive: #CF2E29;
  --border: #DFDFDF;
  --input: #DFDFDF;
  --ring: #255897;

  --imd-blue: #034EA2;
  --imd-blue-dark: #255897;
  --imd-blue-mid: #1A6EA7;
  --imd-blue-light: #45A3E2;
  --imd-cyan: #00A1E4;
  --imd-blue-50: #E3EEFA;
  --line: #95989A;
  --panel: #F2F2F2;
  --night: #091620;

  --status-aprovada: #1B7A5F;   --status-aprovada-bg: #E6F4EF;   --status-aprovada-border: #229272;
  --status-andamento: #FFFFFF;  --status-andamento-bg: #034EA2;  --status-andamento-border: #034EA2;
  --status-liberada: #00699A;   --status-liberada-bg: #E5F6FD;   --status-liberada-border: #00A1E4;
  --status-bloqueada: #5A5B5D;  --status-bloqueada-bg: #EFEFEF;  --status-bloqueada-border: #95989A;
  --status-reprovada: #A8231F;  --status-reprovada-bg: #FBE9E8;  --status-reprovada-border: #CF2E29;
  --status-planejada: #7A5600;  --status-planejada-bg: #FFF5D6;  --status-planejada-border: #7A5600;

  --path-es: #2E3192;  --path-es-bg: #EBEBF7;
  --path-cc: #6B6516;  --path-cc-bg: #F5F4DC;  --path-cc-marker: #AFA625;
  --path-pes: #7F406D; --path-pes-bg: #F6EAF2;

  --warning: #9A4A16; --warning-bg: #FBEEE5;
}

@theme inline {
  --font-sans: "Hind", ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  --color-imd-blue: var(--imd-blue);
  --color-imd-blue-dark: var(--imd-blue-dark);
  --color-imd-blue-mid: var(--imd-blue-mid);
  --color-imd-blue-light: var(--imd-blue-light);
  --color-imd-cyan: var(--imd-cyan);
  --color-imd-blue-50: var(--imd-blue-50);
  --color-line: var(--line);
  --color-panel: var(--panel);
  --color-night: var(--night);

  --color-status-aprovada: var(--status-aprovada);
  --color-status-aprovada-bg: var(--status-aprovada-bg);
  --color-status-aprovada-border: var(--status-aprovada-border);
  --color-status-andamento: var(--status-andamento);
  --color-status-andamento-bg: var(--status-andamento-bg);
  --color-status-andamento-border: var(--status-andamento-border);
  --color-status-liberada: var(--status-liberada);
  --color-status-liberada-bg: var(--status-liberada-bg);
  --color-status-liberada-border: var(--status-liberada-border);
  --color-status-bloqueada: var(--status-bloqueada);
  --color-status-bloqueada-bg: var(--status-bloqueada-bg);
  --color-status-bloqueada-border: var(--status-bloqueada-border);
  --color-status-reprovada: var(--status-reprovada);
  --color-status-reprovada-bg: var(--status-reprovada-bg);
  --color-status-reprovada-border: var(--status-reprovada-border);
  --color-status-planejada: var(--status-planejada);
  --color-status-planejada-bg: var(--status-planejada-bg);
  --color-status-planejada-border: var(--status-planejada-border);

  --color-path-es: var(--path-es);
  --color-path-es-bg: var(--path-es-bg);
  --color-path-cc: var(--path-cc);
  --color-path-cc-bg: var(--path-cc-bg);
  --color-path-cc-marker: var(--path-cc-marker);
  --color-path-pes: var(--path-pes);
  --color-path-pes-bg: var(--path-pes-bg);

  --color-warning: var(--warning);
  --color-warning-bg: var(--warning-bg);
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground font-sans antialiased; }
}
```

Uso: `bg-status-aprovada-bg text-status-aprovada border-status-aprovada-border`, `border-l-[3px] border-path-es`, `font-mono text-muted-foreground`.

Para não repetir classes, centralize o mapeamento num só arquivo (`src/lib/status.js`), com situação → classes, ícone e rótulo, e use-o no painel, no mapa e no planejamento.

**Modo escuro:** fora do escopo do protótipo. Os tokens já estão em variáveis, então ele pode ser adicionado depois com uma classe `.dark` (o `night` do rodapé do IMD é um bom ponto de partida para o fundo).

## 8. Referências

- Portal do IMD, página do BTI (folha de estilos `/portal/assets/custom/css/style.css` e nova marca `/portal/assets/images/nova-marca/1A-Primaria-Gradiente.svg`): https://portal.imd.ufrn.br/portal/ensino/graduacao/bti
- shadcn/ui, temas: https://ui.shadcn.com/docs/theming
