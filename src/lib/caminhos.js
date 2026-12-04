// Caminhos de foco de uma disciplina (E5; reusado no mapa, caminho de foco e planejamento).
//
// Uma disciplina "conta para o caminho de foco" do aluno quando:
// - é obrigatória da ênfase escolhida (matriz 'es' ou 'cc') e NÃO é obrigatória
//   da matriz geral (é o que a ênfase acrescenta); ou
// - faz parte da estrutura de um certificado do PES escolhido pelo aluno
//   (aluno.certificados, ids com acento como em pes.json).

import { progressoCaminho } from './progresso.js'

const cacheEnfase = new WeakMap() // catalogo.matrizes → { es: Set, cc: Set }
const cachePes = new WeakMap() // catalogo.pes → Map(codigo → [campo])

function obrigatorias(matriz) {
  return new Set((matriz?.componentes || []).filter((c) => c.natureza === 'obrigatoria').map((c) => c.codigo))
}

/** Obrigatórias que a ênfase acrescenta à matriz geral. Set vazio para 'geral' ou id desconhecido. */
export function codigosDaEnfase(matrizId, catalogo) {
  const matrizes = catalogo?.matrizes
  if (!matrizes || (matrizId !== 'es' && matrizId !== 'cc')) return new Set()
  let porId = cacheEnfase.get(matrizes)
  if (!porId) {
    const geral = obrigatorias(matrizes.geral)
    porId = {}
    for (const id of ['es', 'cc']) porId[id] = new Set([...obrigatorias(matrizes[id])].filter((c) => !geral.has(c)))
    cacheEnfase.set(matrizes, porId)
  }
  return porId[matrizId] ?? new Set()
}

/** Campos do saber do PES (todos, não só os do aluno) que têm o código na estrutura. */
export function camposPesDaDisciplina(codigo, catalogo) {
  const pes = catalogo?.pes
  if (!Array.isArray(pes)) return []
  let idx = cachePes.get(pes)
  if (!idx) {
    idx = new Map()
    for (const campo of pes) {
      for (const item of campo.componentes || []) {
        if (!idx.has(item.codigo)) idx.set(item.codigo, [])
        idx.get(item.codigo).push(campo)
      }
    }
    cachePes.set(pes, idx)
  }
  return idx.get(codigo) || []
}

/**
 * Caminhos de foco escolhidos pelo aluno para os quais a disciplina conta.
 * @returns {{ tipo: 'enfase'|'pes', id: string, caminho: 'es'|'cc'|'pes', rotulo: string, obrigatoria: boolean }[]}
 *   `caminho` é a chave de lib/status.js (cor do marcador/chip).
 */
export function caminhosDaDisciplina(codigo, aluno, catalogo) {
  if (!aluno) return []
  const out = []
  const matrizId = aluno.matrizId
  if (codigosDaEnfase(matrizId, catalogo).has(codigo)) {
    out.push({
      tipo: 'enfase',
      id: matrizId,
      caminho: matrizId,
      rotulo: matrizId === 'es' ? 'Desenvolvimento de Software' : 'Computação',
      obrigatoria: true,
    })
  }
  const escolhidos = new Set(aluno.certificados || [])
  for (const campo of camposPesDaDisciplina(codigo, catalogo)) {
    if (!escolhidos.has(campo.id)) continue
    const item = campo.componentes.find((c) => c.codigo === codigo)
    out.push({ tipo: 'pes', id: campo.id, caminho: 'pes', rotulo: campo.nome, obrigatoria: Boolean(item?.obrigatoria) })
  }
  return out
}

/** Caminho usado no marcador lateral do cartão ('es' | 'cc' | 'pes' | undefined). A ênfase tem prioridade. */
export function caminhoPrincipal(codigo, aluno, catalogo) {
  return caminhosDaDisciplina(codigo, aluno, catalogo)[0]?.caminho
}

// ---------------------------------------------------------------------------
// E7 Caminho de foco: opções, comparação e simulação da troca de ênfase
// ---------------------------------------------------------------------------

export const ENFASES = [
  { id: 'geral', nome: 'Formação geral', caminho: null },
  { id: 'es', nome: 'Desenvolvimento de Software', caminho: 'es' },
  { id: 'cc', nome: 'Computação', caminho: 'cc' },
]

/** Chave única de uma opção de caminho ('enfase:es', 'pes:ciência-de-dados'). */
export function chaveCaminho(caminho) {
  return `${caminho.tipo}:${caminho.id}`
}

/** Nome de exibição da opção ("Desenvolvimento de Software", "Ciência de Dados"). */
export function nomeDoCaminho(caminho, catalogo) {
  if (caminho.tipo === 'enfase') return ENFASES.find((e) => e.id === caminho.id)?.nome ?? caminho.id
  return (catalogo?.pes || []).find((p) => p.id === caminho.id)?.nome ?? caminho.id
}

/**
 * Disciplinas que formam a opção: obrigatórias da matriz (ênfase) ou estrutura do campo do PES.
 * Componentes ausentes do catálogo ou arquivados ficam de fora.
 * @returns {string[]}
 */
export function disciplinasDoCaminho(caminho, catalogo) {
  const comps = catalogo?.componentes || {}
  let codigos = []
  if (caminho.tipo === 'enfase') {
    codigos = [...obrigatorias(catalogo?.matrizes?.[caminho.id])]
  } else if (caminho.tipo === 'pes') {
    const campo = (catalogo?.pes || []).find((p) => p.id === caminho.id)
    codigos = (campo?.componentes || []).map((c) => c.codigo)
  }
  return [...new Set(codigos)].filter((c) => !comps[c]?.arquivada)
}

/**
 * Comparação lado a lado (UC 08). Para cada opção: disciplinas em comum com pelo
 * menos uma das outras opções e as exclusivas dela.
 * @param {{tipo:'enfase'|'pes', id:string}[]} caminhos
 * @returns {{ caminho, chave, disciplinas:string[], emComum:string[], exclusivas:string[] }[]}
 */
export function compararCaminhos(caminhos, catalogo) {
  const listas = caminhos.map((c) => disciplinasDoCaminho(c, catalogo))
  const contagem = new Map()
  for (const lista of listas) for (const cod of lista) contagem.set(cod, (contagem.get(cod) || 0) + 1)
  return caminhos.map((caminho, i) => ({
    caminho,
    chave: chaveCaminho(caminho),
    disciplinas: listas[i],
    // Em comum na mesma ordem (por código) em todas as colunas, para alinhar a leitura
    emComum: listas[i].filter((c) => contagem.get(c) > 1).sort(),
    exclusivas: listas[i].filter((c) => contagem.get(c) === 1),
  }))
}

/**
 * Efeito de trocar a ênfase do aluno, para o aviso antes de confirmar.
 * @returns {{ antes, depois, passamAFaltar:string[], deixamDeFaltar:string[], planoForaDaMatriz:string[] }}
 */
export function simularTrocaEnfase(aluno, novaMatrizId, catalogo) {
  const antes = progressoCaminho(aluno, { tipo: 'enfase', id: aluno.matrizId }, catalogo)
  const depois = progressoCaminho(aluno, { tipo: 'enfase', id: novaMatrizId }, catalogo)
  const faltavam = new Set(antes.obrigatoriasFaltando)
  const vaoFaltar = new Set(depois.obrigatoriasFaltando)
  const naNova = new Set((catalogo?.matrizes?.[novaMatrizId]?.componentes || []).map((c) => c.codigo))
  const planejadas = (aluno.plano || []).flatMap((p) => p.disciplinas || [])
  return {
    antes,
    depois,
    passamAFaltar: [...vaoFaltar].filter((c) => !faltavam.has(c)),
    deixamDeFaltar: [...faltavam].filter((c) => !vaoFaltar.has(c)),
    planoForaDaMatriz: planejadas.filter((c) => !naNova.has(c)),
  }
}
