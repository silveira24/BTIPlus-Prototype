// Slice da sessão: quem está usando o app agora.
// E1 cria; E3 completa (login encenado, verificação de vínculo etc.).

export const criarSessaoSlice = (estadoInicial) => (set) => ({
  sessao: estadoInicial.sessao,

  // Entra com um perfil: 'admin' ou o id de um aluno
  entrar: (perfilId) => set({ sessao: { perfilId } }),

  // Sai da sessão (volta para o login)
  sair: () => set({ sessao: { perfilId: null } }),
})
