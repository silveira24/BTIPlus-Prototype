// Slice do planejamento: semestres futuros de cada aluno (guardados em alunos[id].plano).
// E1 cria; E8 completa (adicionar/remover disciplinas com validações).

export const criarPlanejamentoSlice = () => (set) => ({
  // Substitui o plano inteiro do aluno: [{ periodo: '2027.1', disciplinas: [codigo] }]
  definirPlano: (alunoId, plano) =>
    set((estado) => {
      const atual = estado.alunos[alunoId]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [alunoId]: { ...atual, plano } } }
    }),
})
