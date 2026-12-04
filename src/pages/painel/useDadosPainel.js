// Dados derivados do painel (E5): progresso, disciplinas da matriz com situação e caminho de foco.
import { useMemo } from 'react'
import {
  codigoEquivalenteCursado,
  disciplinasDaMatriz,
  progressoAluno,
  progressoCaminho,
  situacaoDisciplina,
  ultimaTentativa,
} from '@/lib/progresso'
import { caminhoPrincipal, codigosDaEnfase } from '@/lib/caminhos'

export const NIVEIS = [1, 2, 3, 4, 5, 6, 7]

// Ordem de exibição na lista de optativas
const PESO_SITUACAO = { andamento: 0, aprovada: 1, planejada: 2, reprovada: 3, liberada: 4, bloqueada: 5 }

function enriquecer(d, aluno, catalogo) {
  const situacao = situacaoDisciplina(d.codigo, aluno, catalogo)
  return {
    ...d,
    situacao,
    equivalente: situacao === 'aprovada' ? codigoEquivalenteCursado(d.codigo, aluno, catalogo) : null,
    caminho: caminhoPrincipal(d.codigo, aluno, catalogo),
  }
}

export function ordenarPorSituacao(a, b) {
  return (
    PESO_SITUACAO[a.situacao] - PESO_SITUACAO[b.situacao] ||
    Number(Boolean(b.caminho)) - Number(Boolean(a.caminho)) ||
    a.codigo.localeCompare(b.codigo)
  )
}

export function useDadosPainel(aluno, catalogo) {
  return useMemo(() => {
    if (!aluno) return null
    const progresso = progressoAluno(aluno, catalogo)
    const disciplinas = disciplinasDaMatriz(aluno.matrizId, catalogo).map((d) => enriquecer(d, aluno, catalogo))
    const obrigatorias = disciplinas.filter((d) => d.natureza === 'obrigatoria')
    const optativas = disciplinas.filter((d) => d.natureza === 'optativa')

    // Eletivas: cursadas (aprovadas ou em andamento) fora da matriz e que não cumprem nada por equivalência
    const naMatriz = new Set(disciplinas.map((d) => d.codigo))
    const usadasComoEquivalencia = new Set(disciplinas.flatMap((d) => (d.equivalente ? d.equivalente.split(' + ') : [])))
    const codigosHistorico = [...new Set((aluno.historico || []).map((h) => h.codigo))]
    const eletivas = codigosHistorico
      .filter((c) => !naMatriz.has(c) && !usadasComoEquivalencia.has(c) && catalogo.componentes[c])
      .filter((c) => ['aprovado', 'andamento'].includes(ultimaTentativa(c, aluno)?.situacao))
      .map((c) => enriquecer({ ...catalogo.componentes[c], natureza: 'eletiva', nivel: null }, aluno, catalogo))

    const porNivel = NIVEIS.map((nivel) => {
      const lista = obrigatorias.filter((d) => d.nivel === nivel)
      return {
        nivel,
        disciplinas: lista,
        ch: lista.reduce((s, d) => s + (Number(d.ch) || 0), 0),
        cumpridas: lista.filter((d) => d.situacao === 'aprovada').length,
      }
    })

    const porCodigo = Object.fromEntries([...disciplinas, ...eletivas].map((d) => [d.codigo, d]))
    const emAndamento = progresso.emAndamento.map(
      (c) => porCodigo[c] ?? enriquecer({ ...catalogo.componentes[c], natureza: 'eletiva', nivel: null }, aluno, catalogo),
    )

    // Caminho de foco: obrigatórias que a ênfase acrescenta e certificados do PES escolhidos
    const doEnfase = [...codigosDaEnfase(aluno.matrizId, catalogo)]
    const enfase = doEnfase.length
      ? {
          id: aluno.matrizId,
          total: doEnfase.length,
          cumpridas: doEnfase.filter((c) => porCodigo[c]?.situacao === 'aprovada').length,
        }
      : null
    const certificados = (aluno.certificados || [])
      .map((id) => {
        const campo = (catalogo.pes || []).find((p) => p.id === id)
        return campo ? { id, nome: campo.nome, ...progressoCaminho(aluno, { tipo: 'pes', id }, catalogo) } : null
      })
      .filter(Boolean)

    return { progresso, obrigatorias, optativas, eletivas, porNivel, emAndamento, enfase, certificados }
  }, [aluno, catalogo])
}
