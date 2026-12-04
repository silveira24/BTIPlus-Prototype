// E4: o que o "PDF" do histórico devolve e o que muda na sincronização.
// Nenhum PDF é lido de verdade: qualquer arquivo serve, e o conteúdo "extraído"
// vem de historicoExemplo(alunoId) (src/data/historicosExemplo.js).
import { historicoExemplo } from '@/data/historicosExemplo'
import { PERIODO_ATUAL, progressoAluno } from '@/lib/progresso'

// situação no histórico (dado do SIGAA) → chave de situação do app (StatusBadge)
export const SITUACAO_HISTORICO = { aprovado: 'aprovada', reprovado: 'reprovada', andamento: 'andamento' }

// Média fictícia estável por código (6,5 a 9,9) para as disciplinas que "fecham" no semestre.
function mediaFechamento(codigo) {
  let h = 0
  for (const ch of codigo + PERIODO_ATUAL + 'fechamento') h = (h * 31 + ch.charCodeAt(0)) % 1000
  return Math.round((6.5 + (h % 35) / 10) * 10) / 10
}

/**
 * Histórico "extraído" do PDF enviado. Regra determinística da demonstração:
 * - Aluno sem histórico na store (ex.: Ana no primeiro envio): entra o histórico
 *   de exemplo inteiro, como está em historicosExemplo.js.
 * - Aluno que já tem histórico (Bruno, Carla, ou a Ana num segundo envio): o
 *   exemplo seria igual ao que já está salvo, então simulamos que o semestre
 *   atual (PERIODO_ATUAL = 2026.2) fechou: toda disciplina "andamento" nesse
 *   período passa a "aprovado", com uma média fictícia estável por código.
 *   O resto do histórico fica igual.
 */
export function historicoExtraido(aluno) {
  const exemplo = historicoExemplo(aluno.id)
  if (!aluno.historico?.length) return exemplo
  return exemplo.map((linha) =>
    linha.periodo === PERIODO_ATUAL && linha.situacao === 'andamento'
      ? { ...linha, situacao: 'aprovado', media: mediaFechamento(linha.codigo) }
      : linha,
  )
}

const chave = (h) => `${h.periodo}|${h.codigo}`

/**
 * Diferenças entre o histórico salvo e o extraído, e o efeito no progresso.
 * @returns {{ novas, mudancas: {codigo, periodo, de, para, media}[], removidas, antes, depois, semMudancas }}
 */
export function compararHistoricos(aluno, historicoNovo, catalogo) {
  const antigo = aluno.historico || []
  const mapaAntigo = new Map(antigo.map((h) => [chave(h), h]))
  const mapaNovo = new Map(historicoNovo.map((h) => [chave(h), h]))

  const novas = historicoNovo.filter((h) => !mapaAntigo.has(chave(h)))
  const removidas = antigo.filter((h) => !mapaNovo.has(chave(h)))
  const mudancas = []
  for (const h of historicoNovo) {
    const anterior = mapaAntigo.get(chave(h))
    if (anterior && anterior.situacao !== h.situacao) {
      mudancas.push({ codigo: h.codigo, periodo: h.periodo, de: anterior.situacao, para: h.situacao, media: h.media })
    }
  }

  const antes = progressoAluno(aluno, catalogo)
  const depois = progressoAluno({ ...aluno, historico: historicoNovo }, catalogo)
  return {
    novas,
    mudancas,
    removidas,
    antes,
    depois,
    semMudancas: novas.length === 0 && mudancas.length === 0 && removidas.length === 0,
  }
}

/** Períodos do histórico, do mais recente para o mais antigo: [{ periodo, linhas }]. */
export function agruparPorPeriodo(historico) {
  const grupos = new Map()
  for (const h of historico || []) {
    if (!grupos.has(h.periodo)) grupos.set(h.periodo, [])
    grupos.get(h.periodo).push(h)
  }
  return [...grupos.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([periodo, linhas]) => ({ periodo, linhas }))
}

/** 7.5 → "7,5" */
export function formatarMedia(media) {
  return media == null ? '—' : media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

/** ISO → "04 de dezembro de 2026" */
export function formatarData(iso) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
}

/** ISO → "04/12/2026 às 14:30" */
export function formatarDataHora(iso) {
  const d = new Date(iso)
  return `${d.toLocaleDateString('pt-BR')} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
}

export const DIAS_DESATUALIZADO = 90

/** Dias desde a data (null se não houver). */
export function diasDesde(iso, agora = Date.now()) {
  if (!iso) return null
  const t = Date.parse(iso)
  return Number.isNaN(t) ? null : Math.floor((agora - t) / 86_400_000)
}
