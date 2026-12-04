// Slice do planejamento: semestres futuros de cada aluno (guardados em alunos[id].plano).
// E1 cria; E8 completa. As regras (pré/co-requisitos, limite de CH) ficam em
// src/pages/planejamento/regras.js; as ações de inclusão e de mover validam com elas
// e NÃO alteram o plano quando a inclusão é inválida.
//
// Formato: plano = [{ periodo: '2027.1', disciplinas: [codigo] }], sempre ordenado por período.
import { ordenarPlano, periodoParaNovoSemestre, validarInclusao } from '@/pages/planejamento/regras'

export const criarPlanejamentoSlice = () => (set, get) => {
  // Aplica `fn(planoAtual)` ao plano do aluno (se o aluno existir)
  const alterarPlano = (alunoId, fn) =>
    set((estado) => {
      const atual = estado.alunos[alunoId]
      if (!atual) return {}
      const plano = ordenarPlano(fn(atual.plano || []))
      return { alunos: { ...estado.alunos, [alunoId]: { ...atual, plano } } }
    })

  return {
    // Substitui o plano inteiro do aluno: [{ periodo: '2027.1', disciplinas: [codigo] }]
    definirPlano: (alunoId, plano) => alterarPlano(alunoId, () => plano),

    // Cria um semestre vazio (padrão: o período seguinte ao último do plano). Retorna o período criado.
    adicionarSemestre: (alunoId, periodo) => {
      const aluno = get().alunos[alunoId]
      if (!aluno) return null
      const novo = periodo ?? periodoParaNovoSemestre(aluno.plano)
      if ((aluno.plano || []).some((s) => s.periodo === novo)) return novo
      alterarPlano(alunoId, (plano) => [...plano, { periodo: novo, disciplinas: [] }])
      return novo
    },

    // Remove o semestre e as disciplinas dele (a confirmação fica na tela)
    removerSemestre: (alunoId, periodo) =>
      alterarPlano(alunoId, (plano) => plano.filter((s) => s.periodo !== periodo)),

    // Inclui a disciplina no semestre, se as regras permitirem. Retorna { ok, motivo?, mensagem }.
    adicionarAoPlano: (alunoId, periodo, codigo) => {
      const { alunos, catalogo } = get()
      const aluno = alunos[alunoId]
      if (!aluno) return { ok: false, mensagem: 'Aluno não encontrado.' }
      if (!(aluno.plano || []).some((s) => s.periodo === periodo)) return { ok: false, mensagem: `O semestre ${periodo} não existe no plano.` }
      const r = validarInclusao(codigo, periodo, aluno.plano, aluno, catalogo)
      if (!r.ok) return r
      alterarPlano(alunoId, (plano) =>
        plano.map((s) => (s.periodo === periodo ? { ...s, disciplinas: [...s.disciplinas, codigo] } : s)),
      )
      return r
    },

    // Tira a disciplina do plano (de qualquer semestre). Dependentes ficam inválidas até serem corrigidas.
    removerDoPlano: (alunoId, codigo) =>
      alterarPlano(alunoId, (plano) => plano.map((s) => ({ ...s, disciplinas: s.disciplinas.filter((c) => c !== codigo) }))),

    // Move a disciplina para outro semestre, validando a disciplina no destino. Retorna { ok, motivo?, mensagem }.
    moverNoPlano: (alunoId, codigo, periodoDestino) => {
      const { alunos, catalogo } = get()
      const aluno = alunos[alunoId]
      if (!aluno) return { ok: false, mensagem: 'Aluno não encontrado.' }
      const origem = (aluno.plano || []).find((s) => s.disciplinas.includes(codigo))
      if (origem?.periodo === periodoDestino) return { ok: true, mensagem: '' }
      const r = validarInclusao(codigo, periodoDestino, aluno.plano, aluno, catalogo, { ignorarNoPlano: true })
      if (!r.ok) return r
      alterarPlano(alunoId, (plano) =>
        plano.map((s) => {
          const sem = s.disciplinas.filter((c) => c !== codigo)
          return { ...s, disciplinas: s.periodo === periodoDestino ? [...sem, codigo] : sem }
        }),
      )
      return r
    },
  }
}
