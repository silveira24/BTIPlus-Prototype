// Avaliação de expressões de pré-requisito, co-requisito e equivalência (E2).
//
// Formato das expressões: null (nenhuma), 'CODIGO' ou { op: 'E' | 'OU', args: [...] }.
//
// Regras (docs/dados/README.md):
// - Um código está cumprido se o aluno foi aprovado nele ou em um equivalente.
// - A equivalência vale nos dois sentidos: se A lista B em `equivalencias`,
//   cursar B cumpre A e cursar A cumpre B.
// - Equivalência com `E` (ex.: EST0032 E EST0033) só cumpre A se TODOS do grupo
//   foram aprovados. No sentido inverso, um código que só aparece dentro de um
//   grupo `E` não é cumprido por A (ser equivalente ao par não torna A
//   equivalente a cada parte isolada); só alternativas `OU` valem ao contrário.
// - No sentido inverso, se VÁRIOS componentes listam B como equivalente, B é
//   tratado como um componente antigo dividido em partes (ex.: IMD0019 →
//   IMD1001 + IMD1002 + IMD1003 + IMD1004; DIM0110 → IMD0029 + IMD0030) e só é
//   cumprido com todos eles aprovados. Com um só (ex.: MAT0311 ← IMD0024), basta ele.
// - A equivalência não é transitiva (só um nível), como no SIGAA.
// - Códigos inexistentes no catálogo continuam valendo se o aluno tiver sido
//   aprovado neles (histórico antigo); em `codigosFaltantes` eles só aparecem
//   se não houver alternativa com códigos do catálogo.
//
// `componentes` pode ser o objeto indexado por código (formato da store) ou a
// lista crua de componentes.json.

// ---------------------------------------------------------------------------
// Utilitários internos
// ---------------------------------------------------------------------------

const cacheMapa = new WeakMap() // lista → objeto indexado
const cacheReverso = new WeakMap() // componentes → Map(codigo → [códigos que o listam como equivalente OU])

/** Normaliza `componentes` para objeto indexado por código. */
export function indexarComponentes(componentes) {
  if (!componentes) return {}
  if (!Array.isArray(componentes)) return componentes
  let mapa = cacheMapa.get(componentes)
  if (!mapa) {
    mapa = Object.fromEntries(componentes.map((c) => [c.codigo, c]))
    cacheMapa.set(componentes, mapa)
  }
  return mapa
}

/**
 * Converte o texto cru de uma expressão (ex.: "( A E B ) OU C") em árvore.
 * `E` tem precedência sobre `OU`. Usado para o único caso em componentes.json
 * que veio como { raw } (FIS0313).
 */
export function parsearExpressao(texto) {
  const tokens = String(texto).match(/\(|\)|\bOU\b|\bE\b|[A-Za-z]+\d+/g) || []
  let i = 0
  const juntar = (op, args) => (args.length === 1 ? args[0] : { op, args })
  function ou() {
    const args = [e()]
    while (tokens[i] === 'OU') { i++; args.push(e()) }
    return juntar('OU', args)
  }
  function e() {
    const args = [atomo()]
    while (tokens[i] === 'E') { i++; args.push(atomo()) }
    return juntar('E', args)
  }
  function atomo() {
    const t = tokens[i++]
    if (t === '(') { const r = ou(); i++; return r }
    return t ?? null
  }
  return tokens.length ? ou() : null
}

/** Garante a forma canônica da expressão (trata { raw } e args vazios). */
export function normalizarExpressao(expr) {
  if (expr == null) return null
  if (typeof expr === 'string') return expr
  if (typeof expr.raw === 'string' && !expr.args) return normalizarExpressao(parsearExpressao(expr.raw))
  if (!Array.isArray(expr.args)) return null
  const args = expr.args.map(normalizarExpressao).filter((a) => a != null)
  if (args.length === 0) return null
  if (args.length === 1) return args[0]
  return { op: expr.op === 'E' ? 'E' : 'OU', args }
}

/** Todos os códigos citados numa expressão. */
export function codigosDaExpressao(expr) {
  expr = normalizarExpressao(expr)
  if (expr == null) return []
  if (typeof expr === 'string') return [expr]
  return expr.args.flatMap(codigosDaExpressao)
}

// Códigos que aparecem numa expressão por caminhos só de `OU` (fora de grupos `E`).
function alternativasOU(expr, saida = []) {
  if (expr == null) return saida
  if (typeof expr === 'string') { saida.push(expr); return saida }
  if (expr.op === 'OU') expr.args.forEach((a) => alternativasOU(a, saida))
  else if (expr.args.length === 1) alternativasOU(expr.args[0], saida)
  return saida
}

/**
 * Índice reverso de equivalências: para cada código B, os códigos A que listam
 * B como alternativa `OU` em `equivalencias`. Calculado uma vez por objeto
 * `componentes` (a store cria um objeto novo quando o catálogo muda).
 */
export function indiceEquivalenciaReversa(componentes) {
  const mapa = indexarComponentes(componentes)
  let idx = cacheReverso.get(mapa)
  if (idx) return idx
  idx = new Map()
  for (const c of Object.values(mapa)) {
    const eq = normalizarExpressao(c.equivalencias)
    for (const b of new Set(alternativasOU(eq))) {
      if (b === c.codigo) continue
      if (!idx.has(b)) idx.set(b, [])
      idx.get(b).push(c.codigo)
    }
  }
  cacheReverso.set(mapa, idx)
  return idx
}

// Testemunha de uma expressão avaliada só com aprovação direta: lista de
// códigos aprovados que satisfazem a expressão, ou null.
function testemunhaDireta(expr, aprovadas) {
  if (expr == null) return null
  if (typeof expr === 'string') return aprovadas.has(expr) ? [expr] : null
  if (expr.op === 'E') {
    const todos = []
    for (const a of expr.args) {
      const t = testemunhaDireta(a, aprovadas)
      if (!t) return null
      todos.push(...t)
    }
    return todos
  }
  for (const a of expr.args) {
    const t = testemunhaDireta(a, aprovadas)
    if (t) return t
  }
  return null
}

/**
 * Explica como um código foi cumprido.
 * @returns {null | { direto: true } | { direto: false, via: string[] }}
 *   `via` são os códigos aprovados que o cumprem por equivalência (mais de um
 *   quando a equivalência é um grupo `E`).
 */
export function comoCumpre(codigo, aprovadasSet, componentes) {
  if (aprovadasSet.has(codigo)) return { direto: true }
  const mapa = indexarComponentes(componentes)
  // Sentido direto: o próprio componente lista equivalentes aprovados.
  const eq = normalizarExpressao(mapa[codigo]?.equivalencias)
  const t = testemunhaDireta(eq, aprovadasSet)
  if (t) return { direto: false, via: t }
  // Sentido inverso: algum componente aprovado lista este código como equivalente.
  // Se vários componentes listam o código (ex.: IMD0019, antigo, é listado por
  // IMD1001, IMD1002, IMD1003 e IMD1004), ele foi dividido em partes: só vale
  // com todas aprovadas.
  const reversos = indiceEquivalenciaReversa(mapa).get(codigo) || []
  if (reversos.length > 0 && reversos.every((a) => aprovadasSet.has(a))) return { direto: false, via: [...reversos] }
  return null
}

// ---------------------------------------------------------------------------
// API pública (ARQUITETURA.md)
// ---------------------------------------------------------------------------

/** O código está cumprido (aprovação direta ou por equivalência, nos dois sentidos)? */
export function cumpreCodigo(codigo, aprovadasSet, componentes) {
  return comoCumpre(codigo, aprovadasSet, componentes) != null
}

/** Avalia uma expressão E/OU. `null` (sem requisito) é sempre verdadeira. */
export function avaliarExpressao(expr, aprovadasSet, componentes) {
  expr = normalizarExpressao(expr)
  if (expr == null) return true
  if (typeof expr === 'string') return cumpreCodigo(expr, aprovadasSet, componentes)
  if (expr.op === 'E') return expr.args.every((a) => avaliarExpressao(a, aprovadasSet, componentes))
  return expr.args.some((a) => avaliarExpressao(a, aprovadasSet, componentes))
}

const LIMITE_ALTERNATIVAS = 64

/**
 * O que falta para cumprir a expressão, como grupos alternativos: basta cursar
 * TODOS os códigos de UM dos grupos. Retorna [] se já está cumprida.
 *
 * Ordenação: grupos só com códigos do catálogo primeiro (grupos com códigos
 * inexistentes são descartados quando há alternativa no catálogo); depois os
 * que usam códigos de `preferidos` (ex.: a matriz do aluno); depois os menores.
 *
 * Ex.: IMD0039 sem nada cursado → [['IMD0029']]  ("Falta cursar IMD0029 ou equivalente")
 *
 * @param {*} expr
 * @param {Set<string>} aprovadasSet
 * @param {object|object[]} componentes
 * @param {Set<string>|string[]} [preferidos] códigos a priorizar (opcional)
 * @returns {string[][]}
 */
export function codigosFaltantes(expr, aprovadasSet, componentes, preferidos) {
  expr = normalizarExpressao(expr)
  if (avaliarExpressao(expr, aprovadasSet, componentes)) return []
  const mapa = indexarComponentes(componentes)
  const pref = preferidos instanceof Set ? preferidos : new Set(preferidos || [])

  // Forma normal disjuntiva só com os códigos ainda não cumpridos.
  function dnf(e) {
    if (e == null) return [[]]
    if (typeof e === 'string') return cumpreCodigo(e, aprovadasSet, mapa) ? [[]] : [[e]]
    if (e.op === 'OU') {
      const r = e.args.flatMap(dnf)
      return r.some((g) => g.length === 0) ? [[]] : r.slice(0, LIMITE_ALTERNATIVAS)
    }
    let acc = [[]]
    for (const a of e.args) {
      const sub = dnf(a)
      const prox = []
      for (const g of acc) for (const s of sub) prox.push([...new Set([...g, ...s])])
      acc = prox.slice(0, LIMITE_ALTERNATIVAS)
    }
    return acc
  }

  let grupos = dnf(expr).filter((g) => g.length > 0)
  const noCatalogo = (g) => g.every((c) => mapa[c])
  if (grupos.some(noCatalogo)) grupos = grupos.filter(noCatalogo)

  // Remove duplicados e grupos que contêm outro grupo (redundantes).
  const chave = (g) => [...g].sort().join('|')
  const vistos = new Set()
  grupos = grupos.filter((g) => !vistos.has(chave(g)) && vistos.add(chave(g)))
  grupos = grupos.filter((g) => !grupos.some((h) => h !== g && h.length < g.length && h.every((c) => g.includes(c))))

  const pontos = (g) => g.filter((c) => pref.has(c)).length / g.length
  return grupos
    .map((g, i) => ({ g, i }))
    .sort((a, b) => pontos(b.g) - pontos(a.g) || a.g.length - b.g.length || a.i - b.i)
    .map(({ g }) => g)
}

/**
 * Mensagem curta a partir de `codigosFaltantes`.
 * Ex.: [['IMD0029']] → "Falta cursar IMD0029 ou equivalente".
 */
export function descreverFaltantes(grupos) {
  if (!grupos || grupos.length === 0) return ''
  const g = grupos[0]
  const lista = g.length === 1 ? g[0] : `${g.slice(0, -1).join(', ')} e ${g[g.length - 1]}`
  return `Falta cursar ${lista} ou equivalente`
}
