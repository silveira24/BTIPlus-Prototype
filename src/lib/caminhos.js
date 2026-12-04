// Caminhos de foco de uma disciplina (E5; reusado no mapa, caminho de foco e planejamento).
//
// Uma disciplina "conta para o caminho de foco" do aluno quando:
// - é obrigatória da ênfase escolhida (matriz 'es' ou 'cc') e NÃO é obrigatória
//   da matriz geral (é o que a ênfase acrescenta); ou
// - faz parte da estrutura de um certificado do PES escolhido pelo aluno
//   (aluno.certificados, ids com acento como em pes.json).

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
