// Situação de cada disciplina e progresso do aluno no curso e nos caminhos (E2).
//
// Regras adotadas:
// - Situação (prioridade): aprovada (inclusive por equivalência) > andamento
//   (última tentativa 'andamento') > planejada (está em aluno.plano) > reprovada
//   (última tentativa 'reprovado' e não cumprida por outra via) > liberada
//   (pré-requisitos cumpridos com as aprovadas) > bloqueada.
// - Co-requisitos NÃO bloqueiam a liberação (podem ser cursados juntos); quem
//   monta o plano (E8) confere o co-requisito com `analisarRequisitos`.
// - Uma disciplina 'reprovada' pode ser planejada de novo se os pré-requisitos
//   estiverem cumpridos (ela sempre estava, já que foi cursada): para planejar,
//   trate 'reprovada' como 'liberada' (ver `podePlanejar`).
// - CH obrigatória cumprida: soma das obrigatórias da matriz cumpridas, direto
//   ou por equivalência. Os códigos usados como equivalência de uma obrigatória
//   ficam "consumidos" e não contam de novo como optativa.
// - CH optativa cumprida: aprovadas que não são obrigatórias da matriz. As que
//   não estão na matriz (eletivas) contam até `chMaxEletivos` (240h).
// - Percentual = (obrig + min(opt, optMin) + min(compl, complMin)) / chMinima.
// - Em andamento não conta CH. Componentes arquivados (E9) saem das contas da
//   matriz, mas uma aprovação já registrada continua valendo para equivalência.

import { comoCumpre, avaliarExpressao, codigosFaltantes, normalizarExpressao } from './requisitos.js'

export const PERIODO_ATUAL = '2026.2'
const MAX_ELETIVOS_PADRAO = 240

// ---------------------------------------------------------------------------
// Histórico
// ---------------------------------------------------------------------------

const cacheAprovadas = new WeakMap() // historico (array) → Set

/** Códigos em que o aluno foi aprovado (em qualquer período). */
export function aprovadasDoAluno(aluno) {
  const hist = aluno?.historico
  if (!Array.isArray(hist)) return new Set()
  let s = cacheAprovadas.get(hist)
  if (!s) {
    s = new Set(hist.filter((h) => h.situacao === 'aprovado').map((h) => h.codigo))
    cacheAprovadas.set(hist, s)
  }
  return s
}

/** Última tentativa registrada no histórico para o código (maior período), ou null. */
export function ultimaTentativa(codigo, aluno) {
  let ultima = null
  for (const h of aluno?.historico || []) {
    if (h.codigo !== codigo) continue
    if (!ultima || h.periodo >= ultima.periodo) ultima = h
  }
  return ultima
}

/** Códigos com matrícula em andamento (última tentativa 'andamento'). */
export function emAndamentoDoAluno(aluno) {
  const codigos = new Set((aluno?.historico || []).map((h) => h.codigo))
  return [...codigos].filter((c) => ultimaTentativa(c, aluno)?.situacao === 'andamento')
}

/** O código está em algum semestre do plano? Retorna o período ou null. */
export function periodoPlanejado(codigo, aluno) {
  for (const p of aluno?.plano || []) if (p.disciplinas?.includes(codigo)) return p.periodo
  return null
}

// ---------------------------------------------------------------------------
// Requisitos e situação
// ---------------------------------------------------------------------------

/**
 * Pré e co-requisitos de um código para o aluno.
 * `aprovadasExtras`: códigos a considerar como já cursados (ex.: o E8 passa as
 * disciplinas planejadas em semestres anteriores ao que está montando).
 * Para co-requisito, passe também as do mesmo semestre em `simultaneas`.
 */
export function analisarRequisitos(codigo, aluno, catalogo, { aprovadasExtras = [], simultaneas = [] } = {}) {
  const comps = catalogo.componentes
  const c = comps[codigo]
  const base = aprovadasDoAluno(aluno)
  const aprovadas = aprovadasExtras.length ? new Set([...base, ...aprovadasExtras]) : base
  const comSimultaneas = simultaneas.length ? new Set([...aprovadas, ...simultaneas]) : aprovadas
  const pre = normalizarExpressao(c?.preRequisitos)
  const co = normalizarExpressao(c?.coRequisitos)
  const preOk = avaliarExpressao(pre, aprovadas, comps)
  const coOk = avaliarExpressao(co, comSimultaneas, comps)
  return {
    preOk,
    coOk,
    faltaPre: preOk ? [] : codigosFaltantes(pre, aprovadas, comps, codigosDaMatrizDoAluno(aluno, catalogo)),
    faltaCo: coOk ? [] : codigosFaltantes(co, comSimultaneas, comps, codigosDaMatrizDoAluno(aluno, catalogo)),
  }
}

/** Situação da disciplina: 'aprovada' | 'andamento' | 'planejada' | 'reprovada' | 'liberada' | 'bloqueada'. */
export function situacaoDisciplina(codigo, aluno, catalogo) {
  const comps = catalogo.componentes
  const aprovadas = aprovadasDoAluno(aluno)
  if (comoCumpre(codigo, aprovadas, comps)) return 'aprovada'
  const ultima = ultimaTentativa(codigo, aluno)
  if (ultima?.situacao === 'andamento') return 'andamento'
  if (periodoPlanejado(codigo, aluno)) return 'planejada'
  if (ultima?.situacao === 'reprovado') return 'reprovada'
  return avaliarExpressao(comps[codigo]?.preRequisitos, aprovadas, comps) ? 'liberada' : 'bloqueada'
}

/** Pode entrar no plano? (liberada, ou reprovada com pré-requisitos cumpridos). */
export function podePlanejar(codigo, aluno, catalogo, opcoes) {
  const s = situacaoDisciplina(codigo, aluno, catalogo)
  if (s === 'aprovada' || s === 'andamento') return false
  return analisarRequisitos(codigo, aluno, catalogo, opcoes).preOk
}

/**
 * Se o código foi cumprido por equivalência, retorna o código cursado (ou
 * "A + B" para equivalência em grupo `E`). Aprovação direta ou não cumprida → null.
 * Usado no selo "por equivalência (CÓDIGO)".
 */
export function codigoEquivalenteCursado(codigo, aluno, catalogo) {
  const r = comoCumpre(codigo, aprovadasDoAluno(aluno), catalogo.componentes)
  return r && !r.direto ? r.via.join(' + ') : null
}

// ---------------------------------------------------------------------------
// Matrizes
// ---------------------------------------------------------------------------

/**
 * Componentes de uma matriz, com os dados do catálogo mais `natureza` e `nivel`.
 * Ignora códigos ausentes do catálogo e, por padrão, os arquivados.
 */
export function disciplinasDaMatriz(matrizId, catalogo, { incluirArquivadas = false } = {}) {
  const matriz = catalogo.matrizes?.[matrizId]
  if (!matriz) return []
  const out = []
  for (const m of matriz.componentes) {
    const c = catalogo.componentes[m.codigo]
    if (!c || (c.arquivada && !incluirArquivadas)) continue
    out.push({ ...c, natureza: m.natureza, nivel: m.nivel ?? null })
  }
  return out
}

function codigosDaMatrizDoAluno(aluno, catalogo) {
  const m = catalogo.matrizes?.[aluno?.matrizId]
  return new Set(m ? m.componentes.map((c) => c.codigo) : [])
}

function chDe(codigo, catalogo) {
  return Number(catalogo.componentes[codigo]?.ch) || 0
}

// Cálculo comum a progressoAluno e progressoCaminho (ênfase).
function calcularContraMatriz(aluno, matriz, catalogo) {
  const comps = catalogo.componentes
  const aprovadas = aprovadasDoAluno(aluno)
  const disciplinas = disciplinasDaMatriz(matriz.id, catalogo)
  const obrigatorias = disciplinas.filter((d) => d.natureza === 'obrigatoria')
  const codObrig = new Set(obrigatorias.map((d) => d.codigo))
  const codOpt = new Set(disciplinas.filter((d) => d.natureza === 'optativa').map((d) => d.codigo))

  let obrCumprida = 0
  let obrTotal = 0
  const faltando = []
  const consumidos = new Set()
  for (const d of obrigatorias) {
    obrTotal += Number(d.ch) || 0
    const r = comoCumpre(d.codigo, aprovadas, comps)
    if (r) {
      obrCumprida += Number(d.ch) || 0
      if (!r.direto) r.via.forEach((v) => consumidos.add(v))
    } else faltando.push(d.codigo)
  }

  let optMatriz = 0
  let eletivas = 0
  for (const cod of aprovadas) {
    if (codObrig.has(cod) || consumidos.has(cod)) continue
    if (codOpt.has(cod)) optMatriz += chDe(cod, catalogo)
    else eletivas += chDe(cod, catalogo)
  }
  const maxEletivos = matriz.chMaxEletivos ?? MAX_ELETIVOS_PADRAO
  const optCumprida = optMatriz + Math.min(eletivas, maxEletivos)
  const optMin = matriz.chOptativaMinima ?? 0
  const compCumprida = (aluno?.atividadesComplementares || []).reduce((s, a) => s + (Number(a.ch) || 0), 0)
  const compMin = matriz.chComplementarMinima ?? 0
  const chMinima = matriz.chMinima ?? obrTotal + optMin + compMin

  const chTotal = obrCumprida + Math.min(optCumprida, optMin) + Math.min(compCumprida, compMin)
  return {
    chTotal,
    chMinima,
    percentual: percentual(chTotal, chMinima),
    obrigatoria: { cumprida: obrCumprida, total: obrTotal, faltando },
    optativa: { cumprida: optCumprida, minima: optMin, eletivas },
    complementar: { cumprida: compCumprida, minima: compMin },
  }
}

function percentual(feito, total) {
  if (!total) return 0
  return Math.min(100, Math.round((feito / total) * 100))
}

// ---------------------------------------------------------------------------
// Progresso
// ---------------------------------------------------------------------------

/**
 * Progresso do aluno na matriz dele.
 * @returns {{ chTotal, chMinima, percentual,
 *   obrigatoria: { cumprida, total, faltando: string[] },
 *   optativa: { cumprida, minima, eletivas },
 *   complementar: { cumprida, minima },
 *   emAndamento: string[], chEmAndamento: number }}
 */
export function progressoAluno(aluno, catalogo) {
  const matriz = catalogo.matrizes?.[aluno?.matrizId]
  const emAndamento = emAndamentoDoAluno(aluno)
  const chEmAndamento = emAndamento.reduce((s, c) => s + chDe(c, catalogo), 0)
  if (!matriz) {
    return {
      chTotal: 0, chMinima: 0, percentual: 0,
      obrigatoria: { cumprida: 0, total: 0, faltando: [] },
      optativa: { cumprida: 0, minima: 0, eletivas: 0 },
      complementar: { cumprida: 0, minima: 0 },
      emAndamento, chEmAndamento,
    }
  }
  return { ...calcularContraMatriz(aluno, matriz, catalogo), emAndamento, chEmAndamento }
}

/**
 * Progresso em um caminho de foco.
 * - { tipo: 'enfase', id: 'geral' | 'es' | 'cc' }: mesmas contas de
 *   progressoAluno, mas contra a matriz indicada.
 * - { tipo: 'pes', id }: CH = soma das componentes da estrutura do campo
 *   cumpridas (direto ou por equivalência; cada código cursado conta uma vez);
 *   chMinima do campo; obrigatórias do campo que faltam. `concluido` exige CH
 *   mínima e todas as obrigatórias.
 * @returns {{ chCumprida, chMinima, obrigatoriasFaltando: string[], percentual, concluido, cumpridas?: string[] }}
 */
export function progressoCaminho(aluno, caminho, catalogo) {
  const vazio = { chCumprida: 0, chMinima: 0, obrigatoriasFaltando: [], percentual: 0, concluido: false }
  if (!caminho) return vazio

  if (caminho.tipo === 'enfase') {
    const matriz = catalogo.matrizes?.[caminho.id]
    if (!matriz) return vazio
    const r = calcularContraMatriz(aluno, matriz, catalogo)
    return {
      chCumprida: r.chTotal,
      chMinima: r.chMinima,
      obrigatoriasFaltando: r.obrigatoria.faltando,
      percentual: r.percentual,
      concluido: r.chTotal >= r.chMinima && r.obrigatoria.faltando.length === 0,
      obrigatoria: r.obrigatoria,
      optativa: r.optativa,
      complementar: r.complementar,
    }
  }

  if (caminho.tipo === 'pes') {
    const campo = (catalogo.pes || []).find((p) => p.id === caminho.id)
    if (!campo) return vazio
    const comps = catalogo.componentes
    const aprovadas = aprovadasDoAluno(aluno)
    const usados = new Set()
    const cumpridas = []
    const obrigatoriasFaltando = []
    let chCumprida = 0
    for (const item of campo.componentes) {
      const r = comoCumpre(item.codigo, aprovadas, comps)
      const via = r ? (r.direto ? [item.codigo] : r.via) : null
      if (via && !via.some((v) => usados.has(v))) {
        via.forEach((v) => usados.add(v))
        cumpridas.push(item.codigo)
        chCumprida += Number(item.ch ?? comps[item.codigo]?.ch) || 0
      } else if (item.obrigatoria) {
        obrigatoriasFaltando.push(item.codigo)
      }
    }
    return {
      chCumprida,
      chMinima: campo.chMinima,
      obrigatoriasFaltando,
      percentual: percentual(chCumprida, campo.chMinima),
      concluido: chCumprida >= campo.chMinima && obrigatoriasFaltando.length === 0,
      cumpridas,
    }
  }

  return vazio
}
