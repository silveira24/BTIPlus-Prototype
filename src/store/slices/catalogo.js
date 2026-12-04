// Slice do catálogo: componentes, matrizes, certificados do PES e limite de CH por período.
// E1 cria; E9 completa (incluir, arquivar, verificar ciclos de pré-requisitos).

export const criarCatalogoSlice = (estadoInicial) => (set) => ({
  catalogo: estadoInicial.catalogo,

  // Altera campos de um componente existente (ex.: { nome, ch, preRequisitos })
  atualizarComponente: (codigo, patch) =>
    set((estado) => {
      const atual = estado.catalogo.componentes[codigo]
      if (!atual) return {}
      return {
        catalogo: {
          ...estado.catalogo,
          componentes: { ...estado.catalogo.componentes, [codigo]: { ...atual, ...patch } },
        },
      }
    }),

  // Define o limite de carga horária por período letivo (padrão 480h)
  definirLimiteChPeriodo: (horas) =>
    set((estado) => ({ catalogo: { ...estado.catalogo, limiteChPeriodo: horas } })),
})
