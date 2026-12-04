// Slice dos alunos: dados de cada aluno de exemplo.
// E1 cria; E3 (vínculo), E4 (histórico, consentimento) e E7 (ênfase e certificados) completam.

export const criarAlunosSlice = (estadoInicial) => (set) => ({
  alunos: estadoInicial.alunos,

  // E7: troca a ênfase (matriz) do aluno: 'geral' | 'es' | 'cc'
  definirEnfase: (id, matrizId) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual || !estado.catalogo?.matrizes?.[matrizId]) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, matrizId } } }
    }),

  // E7: define a lista de certificados do PES que o aluno segue (ids de pes.json)
  definirCertificados: (id, certificados) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      return { alunos: { ...estado.alunos, [id]: { ...atual, certificados: [...new Set(certificados)] } } }
    }),

  // E7: passa a seguir (ou deixa de seguir) um certificado do PES
  alternarCertificado: (id, pesId) =>
    set((estado) => {
      const atual = estado.alunos[id]
      if (!atual) return {}
      const lista = atual.certificados || []
      const certificados = lista.includes(pesId) ? lista.filter((c) => c !== pesId) : [...lista, pesId]
      return { alunos: { ...estado.alunos, [id]: { ...atual, certificados } } }
    }),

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
