// Slice dos alunos: dados de cada aluno de exemplo.
// E1 cria; E4 (histórico, consentimento) e E7 (ênfase e certificados) completam.

export const criarAlunosSlice = (estadoInicial) => (set) => ({
  alunos: estadoInicial.alunos,

  // Mescla campos no aluno indicado (ex.: atualizarAluno(id, { matrizId: 'es' }))
  atualizarAluno: (id, patch) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, ...patch } } }
    }),
})
