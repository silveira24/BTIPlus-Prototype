// "O que falta" para cursar uma disciplina (painel do mapa, E6).
import { analisarRequisitos, situacaoDisciplina } from '../../lib/progresso.js'
import { descreverFaltantes } from '../../lib/requisitos.js'

/**
 * Cadeia do que falta para cursar `codigo`: segue o primeiro grupo de
 * `codigosFaltantes` (o mais curto, priorizando a matriz do aluno) de cada
 * disciplina que ainda falta, até chegar às que já podem ser cursadas.
 * @returns {{
 *   preOk: boolean, coOk: boolean, faltaPre: string[][], faltaCo: string[][], mensagem: string,
 *   cadeia: { codigo, situacao, profundidade, falta: string[], mensagem: string }[],
 *   proximoSemestre: string[], emAndamento: string[], aindaBloqueadas: string[],
 * }}
 */
export function analisarFaltantes(codigo, aluno, catalogo) {
  const r = analisarRequisitos(codigo, aluno, catalogo)
  const cadeia = []
  const vistos = new Set([codigo])
  const fila = (r.faltaPre[0] || []).map((c) => ({ c, profundidade: 1 }))
  while (fila.length) {
    const { c, profundidade } = fila.shift()
    if (vistos.has(c)) continue
    vistos.add(c)
    const sub = analisarRequisitos(c, aluno, catalogo)
    const falta = sub.preOk ? [] : sub.faltaPre[0] || []
    cadeia.push({
      codigo: c,
      situacao: situacaoDisciplina(c, aluno, catalogo),
      profundidade,
      falta,
      mensagem: sub.preOk ? '' : descreverFaltantes(sub.faltaPre),
    })
    falta.forEach((f) => fila.push({ c: f, profundidade: profundidade + 1 }))
  }
  const emAndamento = cadeia.filter((x) => x.situacao === 'andamento').map((x) => x.codigo)
  const proximoSemestre = cadeia
    .filter((x) => x.situacao !== 'andamento' && x.falta.length === 0)
    .map((x) => x.codigo)
  const aindaBloqueadas = cadeia.filter((x) => x.falta.length > 0).map((x) => x.codigo)
  return {
    ...r,
    mensagem: descreverFaltantes(r.faltaPre),
    cadeia,
    proximoSemestre,
    emAndamento,
    aindaBloqueadas,
  }
}
