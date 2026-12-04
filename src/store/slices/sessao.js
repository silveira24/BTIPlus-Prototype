// Slice da sessão: quem está usando o app agora (E1 cria; E3 completa).
// A sessão guarda só o perfil ativo; os dados de cada aluno ficam em "alunos" e não
// são tocados ao entrar, sair ou trocar de perfil (por isso nada se perde na troca).
//   sessao: { perfilId: null | 'admin' | '<alunoId>', ultimoPerfilId?: string }

export const criarSessaoSlice = (estadoInicial) => (set) => ({
  sessao: estadoInicial.sessao,

  // Entra com um perfil: 'admin' ou o id de um aluno
  entrar: (perfilId) =>
    set((estado) => ({ sessao: { ...estado.sessao, perfilId } })),

  // Sai da sessão (volta para o login). Lembra o último perfil para destacá-lo no login.
  sair: () =>
    set((estado) => ({
      sessao: { perfilId: null, ultimoPerfilId: estado.sessao.perfilId ?? estado.sessao.ultimoPerfilId ?? null },
    })),
})
