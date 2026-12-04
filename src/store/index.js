// Store global do BTI+ (Zustand + persist no localStorage, chave "btiplus-store").
// Junta os slices e expõe hooks utilitários. Contrato em docs/ARQUITETURA.md.
import { useMemo } from 'react'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { criarEstadoInicial } from '@/data/seed'
import { criarSessaoSlice } from './slices/sessao'
import { criarCatalogoSlice } from './slices/catalogo'
import { criarAlunosSlice } from './slices/alunos'
import { criarPlanejamentoSlice } from './slices/planejamento'

// Aumente este número quando o formato dos dados (ou o seed) mudar:
// quem tinha dados antigos no navegador recebe o estado inicial novo.
const VERSAO_DADOS = 1

// Perfil do Administrador (não fica em "alunos")
export const ADMIN = { id: 'admin', nome: 'Administrador', descricao: 'Diretório Acadêmico' }

export const useStore = create(
  persist(
    (set, get, api) => {
      const inicial = criarEstadoInicial()
      return {
        ...criarSessaoSlice(inicial)(set, get, api),
        ...criarCatalogoSlice(inicial)(set, get, api),
        ...criarAlunosSlice(inicial)(set, get, api),
        ...criarPlanejamentoSlice(inicial)(set, get, api),

        // Restaura todos os dados de demonstração (a sessão volta para o login)
        resetDemo: () => set(criarEstadoInicial()),
      }
    },
    {
      name: 'btiplus-store',
      version: VERSAO_DADOS,
      storage: createJSONStorage(() => localStorage),
      // Só os dados vão para o localStorage; as ações ficam no código
      partialize: (estado) => ({
        sessao: estado.sessao,
        catalogo: estado.catalogo,
        alunos: estado.alunos,
      }),
      // Versão antiga no navegador: descarta e usa o estado inicial atual
      migrate: () => criarEstadoInicial(),
    },
  ),
)

// Exposta no window para os testes Playwright (e para depuração no console)
if (typeof window !== 'undefined') window.btiStore = useStore

// Aluno da sessão (ou null se não houver sessão de aluno)
export function useAlunoAtivo() {
  return useStore((estado) => estado.alunos[estado.sessao.perfilId] ?? null)
}

// Perfil da sessão: { tipo: 'admin' | 'aluno', id, nome, aluno } ou null
export function usePerfilAtivo() {
  const perfilId = useStore((estado) => estado.sessao.perfilId)
  const aluno = useAlunoAtivo()
  return useMemo(() => {
    if (perfilId === ADMIN.id) return { tipo: 'admin', id: ADMIN.id, nome: ADMIN.nome, aluno: null }
    if (aluno) return { tipo: 'aluno', id: aluno.id, nome: aluno.nome, aluno }
    return null
  }, [perfilId, aluno])
}
