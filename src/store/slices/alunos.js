// Slice dos alunos: dados de cada aluno de exemplo.
// E1 cria; E3 (vínculo), E4 (histórico, consentimento) e E7 (ênfase e certificados) completam.

export const criarAlunosSlice = (estadoInicial) => (set) => ({
  alunos: estadoInicial.alunos,

  // Mescla campos no aluno indicado (ex.: atualizarAluno(id, { matrizId: 'es' }))
  atualizarAluno: (id, patch) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, ...patch } } }
    }),

  // E3: marca o vínculo com o BTI como verificado (fim da verificação encenada do primeiro acesso)
  confirmarVinculo: (id) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, vinculoVerificado: true } } }
    }),
})
