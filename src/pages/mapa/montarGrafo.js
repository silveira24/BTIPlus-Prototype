// Montagem do grafo do mapa de pré-requisitos (E6). Funções puras, sem React.
//
// - Nós: obrigatórias da matriz do aluno, em colunas por nível (esquerda → direita).
// - Arestas: pré-requisito (contínua, com seta) e co-requisito (tracejada, sem seta).
// - Expressões `OU` com mais de uma alternativa no grafo ganham um nó "ou" onde as
//   alternativas se juntam; um grupo `E` dentro de um `OU` ganha um nó "e".
// - Códigos fora do grafo (versões antigas, outras matrizes) são trocados pela
//   disciplina do grafo que os cumpre por equivalência; se nenhuma cumpre, saem.

import { cumpreCodigo, normalizarExpressao } from '../../lib/requisitos.js'
import { disciplinasDaMatriz, situacaoDisciplina } from '../../lib/progresso.js'

export const NO_LARGURA = 180
export const NO_ALTURA = 56
export const JUNCAO = 20
const GAP_COLUNA = 64
const GAP_LINHA = 16
const PASSO_COLUNA = NO_LARGURA + GAP_COLUNA
const PASSO_LINHA = NO_ALTURA + GAP_LINHA

export const COR_ARESTA = '#70706F'
export const COR_DESTAQUE = '#034EA2'

// ---------------------------------------------------------------------------
// Expressões restritas aos códigos do grafo
// ---------------------------------------------------------------------------

/**
 * Reescreve a expressão só com códigos do grafo.
 * Retorna { expr, completa, direta }: `completa` = nenhum código precisou ser
 * descartado; `direta` = nenhum código precisou ser trocado por equivalência.
 * - Código fora do grafo: vira a disciplina do grafo que o cumpre por
 *   equivalência (ex.: MAT0311 → IMD0024); sem nenhuma, é descartado.
 * - OU: fica com as alternativas completas e diretas; se não houver, com as
 *   completas (via equivalência); se não houver, com as que sobraram. Assim
 *   códigos antigos só aparecem quando são o único caminho.
 * - E: descarta os argumentos sem correspondente (completa = false).
 */
export function restringirExpressao(expr, noGrafo, componentes) {
  const cacheMapa = new Map()
  function mapear(codigo) {
    if (noGrafo.has(codigo)) return codigo
    if (cacheMapa.has(codigo)) return cacheMapa.get(codigo)
    let achado = null
    for (const c of noGrafo) {
      if (cumpreCodigo(codigo, new Set([c]), componentes)) { achado = c; break }
    }
    cacheMapa.set(codigo, achado)
    return achado
  }
  function chave(e) {
    return typeof e === 'string' ? e : `${e.op}(${e.args.map(chave).sort().join(',')})`
  }
  function dedup(args) {
    const vistos = new Set()
    return args.filter((a) => !vistos.has(chave(a)) && vistos.add(chave(a)))
  }
  function rec(e) {
    if (e == null) return { expr: null, completa: true, direta: true }
    if (typeof e === 'string') {
      const m = mapear(e)
      return { expr: m, completa: m != null, direta: m === e }
    }
    const filhos = e.args.map(rec)
    if (e.op === 'OU') {
      const completas = filhos.filter((f) => f.completa && f.expr != null)
      const diretas = completas.filter((f) => f.direta)
      const usar = diretas.length ? diretas : completas.length ? completas : filhos.filter((f) => f.expr != null)
      const args = dedup(usar.flatMap((f) => (typeof f.expr !== 'string' && f.expr.op === 'OU' ? f.expr.args : [f.expr])))
      const completa = completas.length > 0
      const direta = diretas.length > 0
      if (args.length === 0) return { expr: null, completa: false, direta }
      if (args.length === 1) return { expr: args[0], completa, direta }
      return { expr: { op: 'OU', args }, completa, direta }
    }
    const args = dedup(
      filhos.filter((f) => f.expr != null).flatMap((f) => (typeof f.expr !== 'string' && f.expr.op === 'E' ? f.expr.args : [f.expr])),
    )
    const completa = filhos.every((f) => f.completa)
    const direta = filhos.every((f) => f.direta)
    if (args.length === 0) return { expr: null, completa: false, direta }
    if (args.length === 1) return { expr: args[0], completa, direta }
    return { expr: { op: 'E', args }, completa, direta }
  }
  return rec(normalizarExpressao(expr))
}

function codigosDe(expr) {
  if (expr == null) return []
  if (typeof expr === 'string') return [expr]
  return expr.args.flatMap(codigosDe)
}

// ---------------------------------------------------------------------------
// Grafo
// ---------------------------------------------------------------------------

/**
 * Monta nós e arestas (formato React Flow, sem estilo de seleção) e os índices
 * usados pela seleção e pelo painel.
 * @returns {{
 *   nos: object[], arestas: object[],
 *   disciplinas: Map<string, object>,            // código → { codigo, nome, ch, nivel, situacao }
 *   requisitos: Map<string, Set<string>>,        // código → disciplinas do grafo que ele exige (pré e co)
 *   libera: Map<string, Set<string>>,            // código → disciplinas do grafo que o exigem
 * }}
 */
export function montarGrafo(aluno, catalogo) {
  const comps = catalogo.componentes
  const lista = disciplinasDaMatriz(aluno?.matrizId, catalogo).filter((d) => d.natureza === 'obrigatoria')
  const noGrafo = new Set(lista.map((d) => d.codigo))

  const disciplinas = new Map()
  for (const d of lista) {
    disciplinas.set(d.codigo, {
      codigo: d.codigo,
      nome: d.nome,
      ch: d.ch,
      nivel: Number(d.nivel) || 1,
      situacao: situacaoDisciplina(d.codigo, aluno, catalogo),
    })
  }

  // Expressões restritas ao grafo
  const pre = new Map()
  const co = new Map()
  for (const d of lista) {
    pre.set(d.codigo, restringirExpressao(d.preRequisitos, noGrafo, comps).expr)
    co.set(d.codigo, restringirExpressao(d.coRequisitos, noGrafo, comps).expr)
  }

  const requisitos = new Map(lista.map((d) => [d.codigo, new Set()]))
  const libera = new Map(lista.map((d) => [d.codigo, new Set()]))
  for (const d of lista) {
    for (const c of [...codigosDe(pre.get(d.codigo)), ...codigosDe(co.get(d.codigo))]) {
      if (c === d.codigo) continue
      requisitos.get(d.codigo).add(c)
      libera.get(c).add(d.codigo)
    }
  }

  // --- Posições: colunas por nível, ordem por baricentro ---
  const niveis = [...new Set([...disciplinas.values()].map((d) => d.nivel))].sort((a, b) => a - b)
  const colunaDoNivel = new Map(niveis.map((n, i) => [n, i]))
  const colunas = niveis.map((n) =>
    [...disciplinas.values()].filter((d) => d.nivel === n).map((d) => d.codigo).sort(),
  )
  const maxLinhas = Math.max(...colunas.map((c) => c.length), 1)
  const ordem = new Map()
  const atualizarOrdem = () => {
    colunas.forEach((col) => {
      const deslocamento = (maxLinhas - col.length) / 2
      col.forEach((c, i) => ordem.set(c, i + deslocamento))
    })
  }
  atualizarOrdem()
  const baricentro = (codigo, vizinhos) => {
    const ys = [...vizinhos].map((v) => ordem.get(v)).filter((y) => y != null)
    return ys.length ? ys.reduce((s, y) => s + y, 0) / ys.length : null
  }
  const reordenar = (col, vizinhosDe) => {
    const atual = col.map((c, i) => ({ c, i, b: baricentro(c, vizinhosDe(c)) }))
    // Sem vizinhos: mantém a posição atual como referência
    atual.forEach((x) => { if (x.b == null) x.b = ordem.get(x.c) })
    atual.sort((a, b) => a.b - b.b || a.i - b.i)
    col.splice(0, col.length, ...atual.map((x) => x.c))
  }
  for (let iter = 0; iter < 6; iter++) {
    for (let i = 1; i < colunas.length; i++) {
      reordenar(colunas[i], (c) => requisitos.get(c))
      atualizarOrdem()
    }
    for (let i = colunas.length - 2; i >= 0; i--) {
      reordenar(colunas[i], (c) => libera.get(c))
      atualizarOrdem()
    }
  }
  // Co-requisitos na mesma coluna: deixa os dois vizinhos
  for (const col of colunas) {
    for (const c of [...col]) {
      for (const r of codigosDe(co.get(c))) {
        const i = col.indexOf(c)
        const j = col.indexOf(r)
        if (i < 0 || j < 0 || Math.abs(i - j) === 1) continue
        col.splice(j, 1)
        col.splice(col.indexOf(c), 0, r)
      }
    }
  }
  atualizarOrdem()

  const posicao = new Map()
  colunas.forEach((col, ci) => {
    col.forEach((c) => posicao.set(c, { x: ci * PASSO_COLUNA, y: ordem.get(c) * PASSO_LINHA }))
  })

  const nos = [...disciplinas.values()].map((d) => ({
    id: d.codigo,
    type: 'disciplina',
    position: posicao.get(d.codigo),
    width: NO_LARGURA,
    height: NO_ALTURA,
    data: { ...d },
  }))

  // --- Arestas ---
  const arestas = []
  let seq = 0
  const centroY = (codigo) => posicao.get(codigo).y + NO_ALTURA / 2

  // Liga a expressão `expr` ao nó `alvo`. `para` é a disciplina final (para o destaque).
  function ligar(expr, alvo, para, tipo, juncaoPos) {
    if (expr == null) return []
    if (typeof expr === 'string') {
      arestas.push(criarAresta(expr, alvo, para, [expr], tipo, juncaoPos != null))
      return [expr]
    }
    if (expr.op === 'E' && !juncaoPos) {
      return expr.args.flatMap((a, i) => ligar(a, alvo, para, tipo, null, i))
    }
    // Junção "ou" (ou "e" dentro de um "ou")
    const id = `${expr.op === 'OU' ? 'ou' : 'e'}-${para}-${seq++}`
    const base = juncaoPos ?? { x: posicao.get(para).x - GAP_COLUNA / 2 - JUNCAO / 2, y: centroY(para) - JUNCAO / 2 }
    nos.push({
      id,
      type: 'juncao',
      position: base,
      width: JUNCAO,
      height: JUNCAO,
      selectable: false,
      focusable: false,
      data: { rotulo: expr.op === 'OU' ? 'ou' : 'e', para },
    })
    const origens = []
    expr.args.forEach((a, i) => {
      const filhoPos =
        typeof a === 'string' ? null : { x: base.x - 26, y: base.y + (i - (expr.args.length - 1) / 2) * 30 }
      origens.push(...ligar(a, id, para, tipo, filhoPos ?? undefined))
    })
    arestas.push(criarAresta(id, alvo, para, origens, tipo, juncaoPos != null))
    return origens
  }

  function criarAresta(source, target, para, de, tipo, paraJuncao) {
    const finalNaDisciplina = target === para
    const aresta = {
      id: `${tipo}-${source}-${target}-${seq++}`,
      source,
      target,
      type: 'default',
      data: { tipo, de, para, comSeta: tipo === 'pre' && finalNaDisciplina && !paraJuncao },
    }
    // Co-requisito na mesma coluna: liga por baixo/cima
    const ps = posicao.get(source)
    const pt = posicao.get(target)
    if (ps && pt && ps.x === pt.x) {
      const sourceAcima = ps.y < pt.y
      aresta.sourceHandle = sourceAcima ? 'baixo' : 'topo-s'
      aresta.targetHandle = sourceAcima ? 'topo' : 'baixo-t'
    }
    return aresta
  }

  // Junções de uma mesma disciplina não se sobrepõem
  for (const d of lista) {
    const antes = nos.length
    const p = pre.get(d.codigo)
    if (p && typeof p !== 'string' && p.op === 'E') {
      p.args.forEach((a) => ligar(a, d.codigo, d.codigo, 'pre'))
    } else ligar(p, d.codigo, d.codigo, 'pre')
    ligar(co.get(d.codigo), d.codigo, d.codigo, 'co')
    const novas = nos.slice(antes).filter((n) => n.type === 'juncao' && !n.id.startsWith('e-'))
    novas.forEach((n, i) => { n.position = { ...n.position, y: n.position.y + (i - (novas.length - 1) / 2) * 30 } })
  }

  return { nos, arestas, disciplinas, requisitos, libera }
}

// ---------------------------------------------------------------------------
// Seleção
// ---------------------------------------------------------------------------

/** Cadeia para trás (todos os requisitos, recursivamente) e o que a disciplina libera (nível imediato). */
export function relacionados(codigo, grafo) {
  const antes = new Set()
  const pilha = [codigo]
  while (pilha.length) {
    const c = pilha.pop()
    for (const r of grafo.requisitos.get(c) || []) {
      if (!antes.has(r)) { antes.add(r); pilha.push(r) }
    }
  }
  antes.delete(codigo)
  const depois = new Set(grafo.libera.get(codigo) || [])
  return { antes, depois }
}

/** Uma aresta faz parte do destaque da seleção? */
export function arestaDestacada(aresta, selecionado, rel) {
  const { de, para } = aresta.data
  const cadeia = para === selecionado || rel.antes.has(para)
  if (cadeia && de.some((c) => rel.antes.has(c))) return true
  return rel.depois.has(para) && de.includes(selecionado)
}
