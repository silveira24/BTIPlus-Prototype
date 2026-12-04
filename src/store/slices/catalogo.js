// Slice do catálogo: componentes, matrizes, certificados do PES e limite de CH por período.
// E1 cria; E9 completa (incluir, editar, arquivar, natureza/nível na matriz, ciclos, limite).
import { codigosDaExpressao, normalizarExpressao } from '@/lib/requisitos'

// Formato do código de componente: 3 letras + 4 dígitos (ex.: IMD0029)
export const FORMATO_CODIGO = /^[A-Z]{3}\d{4}$/

// Faixa aceita para o limite de carga horária por período
export const LIMITE_CH_MIN = 120
export const LIMITE_CH_MAX = 720

/**
 * Procura um ciclo de pré-requisitos que passe por `codigo`, considerando todos
 * os códigos citados nas expressões (inclusive alternativas OU).
 * Segue as arestas "A exige B" a partir de `codigo`.
 * @param {string} codigo componente editado
 * @param {object} componentes catálogo indexado por código (já com a alteração aplicada)
 * @returns {string[] | null} caminho do ciclo, ex.: ['IMD0029', 'IMD0039', 'IMD0029']
 */
export function encontrarCicloPreRequisitos(codigo, componentes) {
  const visitados = new Set()
  const caminho = []
  function dfs(atual) {
    caminho.push(atual)
    for (const prox of new Set(codigosDaExpressao(componentes[atual]?.preRequisitos))) {
      if (prox === codigo) return [...caminho, codigo]
      if (visitados.has(prox)) continue
      visitados.add(prox)
      const r = dfs(prox)
      if (r) return r
    }
    caminho.pop()
    return null
  }
  return dfs(codigo)
}

// Mensagem padrão do ciclo
export function descreverCiclo(ciclo) {
  return `Dependência circular de pré-requisitos: ${ciclo.join(' → ')}`
}

// Campos editáveis de um componente, já normalizados
function limparComponente(dados) {
  const saida = {}
  if ('nome' in dados) saida.nome = String(dados.nome ?? '').trim()
  if ('ch' in dados) saida.ch = Number(dados.ch)
  if ('tipo' in dados) saida.tipo = dados.tipo || null
  if ('preRequisitos' in dados) saida.preRequisitos = normalizarExpressao(dados.preRequisitos)
  if ('coRequisitos' in dados) saida.coRequisitos = normalizarExpressao(dados.coRequisitos)
  if ('equivalencias' in dados) saida.equivalencias = normalizarExpressao(dados.equivalencias)
  return saida
}

function validarCampos(c) {
  if (!c.nome) return 'Informe o nome da disciplina.'
  if (!Number.isFinite(c.ch) || c.ch <= 0 || !Number.isInteger(c.ch)) return 'A carga horária deve ser um número inteiro maior que zero.'
  return null
}

// Aplica { natureza, nivel } à entrada do componente na matriz (adiciona se não existir)
function aplicarNaMatriz(matriz, codigo, { natureza, nivel } = {}) {
  const lista = matriz.componentes
  const idx = lista.findIndex((m) => m.codigo === codigo)
  const atual = idx >= 0 ? lista[idx] : { codigo, natureza: 'optativa' }
  const nat = natureza ?? atual.natureza
  const entrada = { codigo, natureza: nat }
  const nv = nivel === undefined ? atual.nivel : nivel
  // nível só faz sentido para obrigatórias (como em matrizes.json)
  if (nat === 'obrigatoria' && nv != null && nv !== '') entrada.nivel = Number(nv)
  const componentes = idx >= 0 ? lista.map((m, i) => (i === idx ? entrada : m)) : [...lista, entrada]
  return { ...matriz, componentes }
}

export const criarCatalogoSlice = (estadoInicial) => (set, get) => {
  // Troca um componente no catálogo
  const gravarComponente = (codigo, componente) =>
    set((estado) => ({
      catalogo: { ...estado.catalogo, componentes: { ...estado.catalogo.componentes, [codigo]: componente } },
    }))

  return {
    catalogo: estadoInicial.catalogo,

    // Altera campos de um componente existente (ex.: { nome, ch, preRequisitos }), sem validação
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

    /**
     * Edita um componente com validação (nome, CH > 0, sem ciclo de pré-requisitos).
     * Se `naMatriz` vier, também altera natureza/nível na matriz indicada.
     * @param {string} codigo
     * @param {{nome?, ch?, tipo?, preRequisitos?, coRequisitos?, equivalencias?}} dados
     * @param {{matrizId: string, natureza?: 'obrigatoria'|'optativa', nivel?: number|null}} [naMatriz]
     * @returns {{ok: true} | {ok: false, erro: string, ciclo?: string[]}}
     */
    salvarComponente: (codigo, dados, naMatriz) => {
      const { componentes, matrizes } = get().catalogo
      const atual = componentes[codigo]
      if (!atual) return { ok: false, erro: `Disciplina ${codigo} não encontrada.` }
      const novo = { ...atual, ...limparComponente(dados) }
      const erro = validarCampos(novo)
      if (erro) return { ok: false, erro }
      const ciclo = encontrarCicloPreRequisitos(codigo, { ...componentes, [codigo]: novo })
      if (ciclo) return { ok: false, erro: descreverCiclo(ciclo), ciclo }
      set((estado) => {
        const catalogo = {
          ...estado.catalogo,
          componentes: { ...estado.catalogo.componentes, [codigo]: novo },
        }
        if (naMatriz?.matrizId && matrizes[naMatriz.matrizId]) {
          catalogo.matrizes = {
            ...estado.catalogo.matrizes,
            [naMatriz.matrizId]: aplicarNaMatriz(estado.catalogo.matrizes[naMatriz.matrizId], codigo, naMatriz),
          }
        }
        return { catalogo }
      })
      return { ok: true }
    },

    /**
     * Inclui um componente novo no catálogo e na matriz indicada.
     * @param {{codigo, nome, ch, tipo?, preRequisitos?, coRequisitos?, equivalencias?}} componente
     * @param {string} matrizId 'geral' | 'es' | 'cc'
     * @param {{natureza?: 'obrigatoria'|'optativa', nivel?: number|null}} [naMatriz]
     * @returns {{ok: true} | {ok: false, erro: string, ciclo?: string[]}}
     */
    incluirComponente: (componente, matrizId, { natureza = 'optativa', nivel = null } = {}) => {
      const { componentes, matrizes } = get().catalogo
      const codigo = String(componente?.codigo ?? '').trim().toUpperCase()
      if (!FORMATO_CODIGO.test(codigo)) return { ok: false, erro: 'O código deve ter 3 letras e 4 números (ex.: IMD0029).' }
      if (componentes[codigo]) return { ok: false, erro: `Já existe uma disciplina com o código ${codigo}.` }
      if (!matrizes[matrizId]) return { ok: false, erro: 'Matriz não encontrada.' }
      const novo = {
        codigo,
        nome: '',
        ch: 0,
        tipo: 'disciplina',
        preRequisitos: null,
        coRequisitos: null,
        equivalencias: null,
        idSigaa: null,
        arquivada: false,
        ...limparComponente(componente),
      }
      const erro = validarCampos(novo)
      if (erro) return { ok: false, erro }
      const ciclo = encontrarCicloPreRequisitos(codigo, { ...componentes, [codigo]: novo })
      if (ciclo) return { ok: false, erro: descreverCiclo(ciclo), ciclo }
      set((estado) => ({
        catalogo: {
          ...estado.catalogo,
          componentes: { ...estado.catalogo.componentes, [codigo]: novo },
          matrizes: {
            ...estado.catalogo.matrizes,
            [matrizId]: aplicarNaMatriz(estado.catalogo.matrizes[matrizId], codigo, { natureza, nivel }),
          },
        },
      }))
      return { ok: true, codigo }
    },

    // Arquiva sem apagar: some das contas das matrizes (disciplinasDaMatriz ignora arquivadas)
    arquivarComponente: (codigo) => {
      const atual = get().catalogo.componentes[codigo]
      if (atual) gravarComponente(codigo, { ...atual, arquivada: true })
    },

    desarquivarComponente: (codigo) => {
      const atual = get().catalogo.componentes[codigo]
      if (atual) gravarComponente(codigo, { ...atual, arquivada: false })
    },

    /**
     * Altera natureza e/ou nível de um componente numa matriz (adiciona à matriz se não estiver).
     * @param {string} matrizId
     * @param {string} codigo
     * @param {{natureza?: 'obrigatoria'|'optativa', nivel?: number|null}} dados
     */
    definirNaMatriz: (matrizId, codigo, dados) =>
      set((estado) => {
        const matriz = estado.catalogo.matrizes[matrizId]
        if (!matriz || !estado.catalogo.componentes[codigo]) return {}
        return {
          catalogo: {
            ...estado.catalogo,
            matrizes: { ...estado.catalogo.matrizes, [matrizId]: aplicarNaMatriz(matriz, codigo, dados) },
          },
        }
      }),

    /**
     * Define o limite de carga horária por período letivo (padrão 480h).
     * @returns {{ok: true} | {ok: false, erro: string}}
     */
    definirLimiteChPeriodo: (horas) => {
      const h = Number(horas)
      if (!Number.isInteger(h) || h < LIMITE_CH_MIN || h > LIMITE_CH_MAX) {
        return { ok: false, erro: `O limite deve ser um número inteiro entre ${LIMITE_CH_MIN}h e ${LIMITE_CH_MAX}h.` }
      }
      set((estado) => ({ catalogo: { ...estado.catalogo, limiteChPeriodo: h } }))
      return { ok: true }
    },
  }
}
