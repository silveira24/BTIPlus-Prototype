// Lista de disciplinas disponíveis para planejar (E8): matriz do aluno + componentes
// dos certificados do PES escolhidos, sem as aprovadas, em andamento ou já planejadas.
import { useMemo } from 'react'
import { disciplinasDaMatriz, situacaoDisciplina } from '@/lib/progresso'
import { caminhosDaDisciplina } from '@/lib/caminhos'

const FORA = new Set(['aprovada', 'andamento', 'planejada'])

// Ordem dentro do grupo do caminho: obrigatória da ênfase, obrigatória do certificado, demais do certificado
function pesoCaminho(caminhos) {
  if (caminhos.some((c) => c.tipo === 'enfase')) return 0
  if (caminhos.some((c) => c.obrigatoria)) return 1
  return 2
}

/**
 * @returns {{ caminho: Item[], obrigatorias: Item[], optativas: Item[], todas: Item[] }}
 *   Item = { codigo, nome, ch, nivel, natureza, situacao, caminho, caminhos, grupo }
 */
export function useDisponiveis(aluno, catalogo) {
  return useMemo(() => {
    if (!aluno) return { caminho: [], obrigatorias: [], optativas: [], todas: [] }
    const daMatriz = disciplinasDaMatriz(aluno.matrizId, catalogo)
    const vistos = new Set(daMatriz.map((d) => d.codigo))
    // Componentes dos certificados do aluno que não estão na matriz (contam como eletivas)
    const extras = []
    for (const campo of catalogo.pes || []) {
      if (!(aluno.certificados || []).includes(campo.id)) continue
      for (const item of campo.componentes || []) {
        const c = catalogo.componentes[item.codigo]
        if (!c || c.arquivada || vistos.has(c.codigo)) continue
        vistos.add(c.codigo)
        extras.push({ ...c, natureza: 'eletiva', nivel: null })
      }
    }

    const itens = []
    for (const d of [...daMatriz, ...extras]) {
      const situacao = situacaoDisciplina(d.codigo, aluno, catalogo)
      if (FORA.has(situacao)) continue
      const caminhos = caminhosDaDisciplina(d.codigo, aluno, catalogo)
      itens.push({
        codigo: d.codigo,
        nome: d.nome,
        ch: Number(d.ch) || 0,
        nivel: d.nivel,
        natureza: d.natureza,
        situacao,
        caminhos,
        caminho: caminhos[0]?.caminho,
        grupo: caminhos.length ? 'caminho' : d.natureza === 'obrigatoria' ? 'obrigatoria' : 'optativa',
      })
    }

    const porNivel = (a, b) => (a.nivel ?? 99) - (b.nivel ?? 99) || a.codigo.localeCompare(b.codigo)
    const caminho = itens
      .filter((i) => i.grupo === 'caminho')
      .sort((a, b) => pesoCaminho(a.caminhos) - pesoCaminho(b.caminhos) || porNivel(a, b))
    const obrigatorias = itens.filter((i) => i.grupo === 'obrigatoria').sort(porNivel)
    const optativas = itens.filter((i) => i.grupo === 'optativa').sort((a, b) => a.codigo.localeCompare(b.codigo))
    return { caminho, obrigatorias, optativas, todas: [...caminho, ...obrigatorias, ...optativas] }
  }, [aluno, catalogo])
}
