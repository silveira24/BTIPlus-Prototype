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

  // E4: aceite do termo de consentimento LGPD (guarda a data do aceite)
  aceitarConsentimento: (id) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, consentimentoLGPD: true, consentimentoEm: new Date().toISOString() } } }
    }),

  // E4: revoga o consentimento. Neste protótipo o histórico já salvo é mantido,
  // mas um novo envio fica bloqueado até o termo ser aceito de novo.
  revogarConsentimento: (id) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, consentimentoLGPD: false, consentimentoEm: null, consentimentoRevogadoEm: new Date().toISOString() } } }
    }),

  // E4: grava o histórico extraído do PDF e a data da sincronização
  sincronizarHistorico: (id, historicoNovo) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return {
        alunos: {
          ...estado.alunos,
          [id]: { ...atual, historico: historicoNovo, ultimaSincronizacao: new Date().toISOString() },
        },
      }
    }),
})
